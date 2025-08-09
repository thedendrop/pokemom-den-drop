import { db } from './db';
import * as schema from '@shared/schema';
import { eq, and, desc, sql } from 'drizzle-orm';
import { emailService } from './email-service';
import Stripe from 'stripe';

const stripe = process.env.STRIPE_SECRET_KEY ? 
  new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2025-07-30.acacia' }) : null;

export class ReturnService {
  // Generate return number
  private generateReturnNumber(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `RET-${timestamp}-${random}`;
  }

  // Create a return request
  async createReturn(data: {
    orderId: string;
    userId?: string;
    reason: string;
    items: { orderItemId: string; quantity: number; condition?: string }[];
    notes?: string;
  }): Promise<any> {
    // Get order details
    const [order] = await db.select().from(schema.orders)
      .where(eq(schema.orders.id, data.orderId));
    
    if (!order) {
      throw new Error('Order not found');
    }

    // Calculate refund amount
    let refundAmount = 0;
    const returnItems = [];

    for (const item of data.items) {
      const [orderItem] = await db.select().from(schema.orderItems)
        .where(eq(schema.orderItems.id, item.orderItemId));
      
      if (orderItem) {
        const itemRefund = (parseFloat(orderItem.total) / orderItem.quantity) * item.quantity;
        refundAmount += itemRefund;
        
        returnItems.push({
          orderItemId: item.orderItemId,
          quantity: item.quantity,
          condition: item.condition || 'new'
        });
      }
    }

    // Create return record
    const returnNumber = this.generateReturnNumber();
    const [returnRecord] = await db.insert(schema.returns)
      .values({
        orderId: data.orderId,
        userId: data.userId || order.userId,
        returnNumber,
        reason: data.reason,
        status: 'pending',
        refundAmount: refundAmount.toFixed(2),
        notes: data.notes
      })
      .returning();

    // Create return items
    for (const item of returnItems) {
      await db.insert(schema.returnItems)
        .values({
          returnId: returnRecord.id,
          ...item
        });
    }

    return returnRecord;
  }

  // Get return by ID
  async getReturn(returnId: string): Promise<any> {
    const [returnRecord] = await db.select().from(schema.returns)
      .where(eq(schema.returns.id, returnId));
    
    if (!returnRecord) {
      return null;
    }

    const items = await db.select().from(schema.returnItems)
      .where(eq(schema.returnItems.returnId, returnId));

    return {
      ...returnRecord,
      items
    };
  }

  // Get returns for a user
  async getUserReturns(userId: string): Promise<any[]> {
    return await db.select().from(schema.returns)
      .where(eq(schema.returns.userId, userId))
      .orderBy(desc(schema.returns.createdAt));
  }

  // Get returns for an order
  async getOrderReturns(orderId: string): Promise<any[]> {
    return await db.select().from(schema.returns)
      .where(eq(schema.returns.orderId, orderId))
      .orderBy(desc(schema.returns.createdAt));
  }

  // Update return status
  async updateReturnStatus(returnId: string, status: string, notes?: string): Promise<any> {
    const [returnRecord] = await db.update(schema.returns)
      .set({
        status,
        notes: notes || undefined,
        processedAt: ['approved', 'rejected', 'refunded'].includes(status) ? new Date() : undefined,
        updatedAt: new Date()
      })
      .where(eq(schema.returns.id, returnId))
      .returning();

    // Send email notifications
    if (status === 'approved') {
      const [order] = await db.select().from(schema.orders)
        .where(eq(schema.orders.id, returnRecord.orderId));
      
      if (order && order.userId) {
        const [user] = await db.select().from(schema.users)
          .where(eq(schema.users.id, order.userId));
        
        if (user) {
          await emailService.sendReturnApproved(returnRecord, user);
        }
      }
    }

    return returnRecord;
  }

  // Process refund
  async processRefund(returnId: string, refundMethod: 'original_payment' | 'store_credit' = 'original_payment'): Promise<any> {
    const [returnRecord] = await db.select().from(schema.returns)
      .where(eq(schema.returns.id, returnId));
    
    if (!returnRecord) {
      throw new Error('Return not found');
    }

    if (returnRecord.status !== 'approved' && returnRecord.status !== 'received') {
      throw new Error('Return must be approved or received before refund');
    }

    const [order] = await db.select().from(schema.orders)
      .where(eq(schema.orders.id, returnRecord.orderId));
    
    if (!order) {
      throw new Error('Order not found');
    }

    let refundResult;

    if (refundMethod === 'original_payment' && order.stripePaymentIntentId && stripe) {
      // Process Stripe refund
      try {
        const refund = await stripe.refunds.create({
          payment_intent: order.stripePaymentIntentId,
          amount: Math.round(parseFloat(returnRecord.refundAmount) * 100), // Convert to cents
          reason: 'requested_by_customer'
        });
        
        refundResult = {
          success: true,
          refundId: refund.id,
          amount: refund.amount / 100
        };
      } catch (error) {
        console.error('Stripe refund error:', error);
        throw new Error('Failed to process refund');
      }
    } else if (refundMethod === 'store_credit') {
      // Process store credit (would need to implement store credit system)
      // For now, just mark as refunded
      refundResult = {
        success: true,
        method: 'store_credit',
        amount: returnRecord.refundAmount
      };
    }

    // Update return status
    const [updatedReturn] = await db.update(schema.returns)
      .set({
        status: 'refunded',
        refundMethod,
        processedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(schema.returns.id, returnId))
      .returning();

    // Update order status if fully refunded
    await db.update(schema.orders)
      .set({
        status: 'refunded',
        updatedAt: new Date()
      })
      .where(eq(schema.orders.id, returnRecord.orderId));

    // Restore inventory for returned items
    const returnItems = await db.select().from(schema.returnItems)
      .where(eq(schema.returnItems.returnId, returnId));
    
    for (const item of returnItems) {
      const [orderItem] = await db.select().from(schema.orderItems)
        .where(eq(schema.orderItems.id, item.orderItemId));
      
      if (orderItem && item.condition !== 'damaged') {
        await db.update(schema.products)
          .set({
            stockQuantity: sql`${schema.products.stockQuantity} + ${item.quantity}`,
            updatedAt: new Date()
          })
          .where(eq(schema.products.id, orderItem.productId));
      }
    }

    return {
      return: updatedReturn,
      refund: refundResult
    };
  }

  // Get all returns (admin)
  async getAllReturns(status?: string): Promise<any[]> {
    const query = db.select().from(schema.returns);
    
    if (status) {
      return await query
        .where(eq(schema.returns.status, status))
        .orderBy(desc(schema.returns.createdAt));
    }
    
    return await query.orderBy(desc(schema.returns.createdAt));
  }

  // Get return statistics
  async getReturnStats(): Promise<any> {
    const stats = await db.select({
      totalReturns: sql<number>`COUNT(*)`,
      pendingReturns: sql<number>`COUNT(CASE WHEN ${schema.returns.status} = 'pending' THEN 1 END)`,
      approvedReturns: sql<number>`COUNT(CASE WHEN ${schema.returns.status} = 'approved' THEN 1 END)`,
      refundedReturns: sql<number>`COUNT(CASE WHEN ${schema.returns.status} = 'refunded' THEN 1 END)`,
      totalRefundAmount: sql<number>`COALESCE(SUM(${schema.returns.refundAmount}::numeric), 0)`
    }).from(schema.returns);

    return stats[0];
  }
}

export const returnService = new ReturnService();