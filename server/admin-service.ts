import { db } from './db';
import * as schema from '@shared/schema';
import { sql, eq, and, desc, gte, lte, between } from 'drizzle-orm';

export class AdminService {
  // Dashboard Analytics
  async getDashboardStats(startDate?: Date, endDate?: Date) {
    const dateFilter = startDate && endDate ? 
      and(
        gte(schema.orders.createdAt, startDate),
        lte(schema.orders.createdAt, endDate)
      ) : undefined;

    // Total Sales
    const salesQuery = await db.select({
      totalSales: sql<number>`COALESCE(SUM(${schema.orders.total}::numeric), 0)`,
      orderCount: sql<number>`COUNT(*)`,
      avgOrderValue: sql<number>`COALESCE(AVG(${schema.orders.total}::numeric), 0)`
    }).from(schema.orders)
      .where(and(
        eq(schema.orders.paymentStatus, 'paid'),
        dateFilter
      ));

    // Customer Stats
    const customerStats = await db.select({
      totalCustomers: sql<number>`COUNT(DISTINCT ${schema.users.id})`,
      newCustomers: sql<number>`COUNT(DISTINCT CASE WHEN ${schema.users.createdAt} >= ${startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)} THEN ${schema.users.id} END)`
    }).from(schema.users)
      .where(eq(schema.users.role, 'customer'));

    // Product Stats
    const productStats = await db.select({
      totalProducts: sql<number>`COUNT(*)`,
      lowStockProducts: sql<number>`COUNT(CASE WHEN ${schema.products.stockQuantity} <= ${schema.products.lowStockThreshold} THEN 1 END)`,
      outOfStock: sql<number>`COUNT(CASE WHEN ${schema.products.stockQuantity} = 0 THEN 1 END)`
    }).from(schema.products)
      .where(eq(schema.products.isActive, true));

    // Recent Orders
    const recentOrders = await db.select({
      id: schema.orders.id,
      orderNumber: schema.orders.orderNumber,
      customerName: schema.orders.customerName,
      total: schema.orders.total,
      status: schema.orders.status,
      createdAt: schema.orders.createdAt
    }).from(schema.orders)
      .orderBy(desc(schema.orders.createdAt))
      .limit(10);

    // Top Products
    const topProducts = await db.select({
      productId: schema.orderItems.productId,
      productName: schema.orderItems.productName,
      totalSold: sql<number>`SUM(${schema.orderItems.quantity})`,
      totalRevenue: sql<number>`SUM(${schema.orderItems.total}::numeric)`
    }).from(schema.orderItems)
      .innerJoin(schema.orders, eq(schema.orderItems.orderId, schema.orders.id))
      .where(and(
        eq(schema.orders.paymentStatus, 'paid'),
        dateFilter
      ))
      .groupBy(schema.orderItems.productId, schema.orderItems.productName)
      .orderBy(desc(sql`SUM(${schema.orderItems.total}::numeric)`))
      .limit(5);

    // Revenue by Day (last 30 days)
    const revenueByDay = await db.select({
      date: sql<string>`DATE(${schema.orders.createdAt})`,
      revenue: sql<number>`SUM(${schema.orders.total}::numeric)`,
      orders: sql<number>`COUNT(*)`
    }).from(schema.orders)
      .where(and(
        eq(schema.orders.paymentStatus, 'paid'),
        gte(schema.orders.createdAt, new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
      ))
      .groupBy(sql`DATE(${schema.orders.createdAt})`)
      .orderBy(sql`DATE(${schema.orders.createdAt})`);

    return {
      sales: salesQuery[0],
      customers: customerStats[0],
      products: productStats[0],
      recentOrders,
      topProducts,
      revenueByDay
    };
  }

  // Sales Reports
  async getSalesReport(startDate: Date, endDate: Date, groupBy: 'day' | 'week' | 'month' = 'day') {
    const dateFormat = {
      day: 'YYYY-MM-DD',
      week: 'YYYY-WW',
      month: 'YYYY-MM'
    }[groupBy];

    const sales = await db.select({
      period: sql<string>`TO_CHAR(${schema.orders.createdAt}, ${dateFormat})`,
      orders: sql<number>`COUNT(*)`,
      revenue: sql<number>`SUM(${schema.orders.total}::numeric)`,
      tax: sql<number>`SUM(${schema.orders.tax}::numeric)`,
      shipping: sql<number>`SUM(${schema.orders.shipping}::numeric)`,
      discount: sql<number>`SUM(${schema.orders.discount}::numeric)`,
      netRevenue: sql<number>`SUM(${schema.orders.subtotal}::numeric)`
    }).from(schema.orders)
      .where(and(
        eq(schema.orders.paymentStatus, 'paid'),
        between(schema.orders.createdAt, startDate, endDate)
      ))
      .groupBy(sql`TO_CHAR(${schema.orders.createdAt}, ${dateFormat})`)
      .orderBy(sql`TO_CHAR(${schema.orders.createdAt}, ${dateFormat})`);

    return sales;
  }

  // Customer Reports
  async getCustomerReport() {
    const customers = await db.select({
      id: schema.users.id,
      email: schema.users.email,
      firstName: schema.users.firstName,
      lastName: schema.users.lastName,
      totalSpent: schema.users.totalSpent,
      totalOrders: schema.users.totalOrders,
      createdAt: schema.users.createdAt,
      lastOrderDate: sql<Date>`(
        SELECT MAX(created_at) 
        FROM ${schema.orders} 
        WHERE user_id = ${schema.users.id}
      )`
    }).from(schema.users)
      .where(eq(schema.users.role, 'customer'))
      .orderBy(desc(schema.users.totalSpent));

    return customers;
  }

  // Inventory Report
  async getInventoryReport() {
    const inventory = await db.select({
      id: schema.products.id,
      name: schema.products.name,
      sku: schema.products.sku,
      stockQuantity: schema.products.stockQuantity,
      lowStockThreshold: schema.products.lowStockThreshold,
      cost: schema.products.cost,
      price: schema.products.price,
      inventoryValue: sql<number>`${schema.products.stockQuantity} * COALESCE(${schema.products.cost}, ${schema.products.price})::numeric`,
      status: sql<string>`
        CASE 
          WHEN ${schema.products.stockQuantity} = 0 THEN 'Out of Stock'
          WHEN ${schema.products.stockQuantity} <= ${schema.products.lowStockThreshold} THEN 'Low Stock'
          ELSE 'In Stock'
        END
      `
    }).from(schema.products)
      .where(eq(schema.products.isActive, true))
      .orderBy(schema.products.stockQuantity);

    const summary = await db.select({
      totalProducts: sql<number>`COUNT(*)`,
      totalValue: sql<number>`SUM(${schema.products.stockQuantity} * COALESCE(${schema.products.cost}, ${schema.products.price})::numeric)`,
      outOfStock: sql<number>`COUNT(CASE WHEN ${schema.products.stockQuantity} = 0 THEN 1 END)`,
      lowStock: sql<number>`COUNT(CASE WHEN ${schema.products.stockQuantity} > 0 AND ${schema.products.stockQuantity} <= ${schema.products.lowStockThreshold} THEN 1 END)`
    }).from(schema.products)
      .where(eq(schema.products.isActive, true));

    return {
      products: inventory,
      summary: summary[0]
    };
  }

  // Best Sellers Report
  async getBestSellers(limit: number = 10, days: number = 30) {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    
    const bestSellers = await db.select({
      productId: schema.orderItems.productId,
      productName: schema.orderItems.productName,
      product: schema.products,
      unitsSold: sql<number>`SUM(${schema.orderItems.quantity})`,
      revenue: sql<number>`SUM(${schema.orderItems.total}::numeric)`,
      orders: sql<number>`COUNT(DISTINCT ${schema.orderItems.orderId})`
    }).from(schema.orderItems)
      .innerJoin(schema.orders, eq(schema.orderItems.orderId, schema.orders.id))
      .innerJoin(schema.products, eq(schema.orderItems.productId, schema.products.id))
      .where(and(
        eq(schema.orders.paymentStatus, 'paid'),
        gte(schema.orders.createdAt, startDate)
      ))
      .groupBy(schema.orderItems.productId, schema.orderItems.productName, schema.products.id)
      .orderBy(desc(sql`SUM(${schema.orderItems.quantity})`))
      .limit(limit);

    return bestSellers;
  }

  // Abandoned Carts Report
  async getAbandonedCarts(hoursOld: number = 24) {
    const cutoffTime = new Date(Date.now() - hoursOld * 60 * 60 * 1000);
    
    const abandonedCarts = await db.select({
      sessionId: schema.cartItems.sessionId,
      userId: schema.cartItems.userId,
      itemCount: sql<number>`COUNT(*)`,
      totalValue: sql<number>`SUM(${schema.cartItems.quantity} * ${schema.products.price}::numeric)`,
      lastUpdated: sql<Date>`MAX(${schema.cartItems.updatedAt})`,
      user: schema.users
    }).from(schema.cartItems)
      .leftJoin(schema.products, eq(schema.cartItems.productId, schema.products.id))
      .leftJoin(schema.users, eq(schema.cartItems.userId, schema.users.id))
      .where(lte(schema.cartItems.updatedAt, cutoffTime))
      .groupBy(schema.cartItems.sessionId, schema.cartItems.userId, schema.users.id)
      .orderBy(desc(sql`MAX(${schema.cartItems.updatedAt})`));

    return abandonedCarts;
  }

  // Returns Report
  async getReturnsReport(startDate?: Date, endDate?: Date) {
    const dateFilter = startDate && endDate ? 
      between(schema.returns.createdAt, startDate, endDate) : undefined;

    const returns = await db.select({
      id: schema.returns.id,
      returnNumber: schema.returns.returnNumber,
      order: schema.orders,
      reason: schema.returns.reason,
      status: schema.returns.status,
      refundAmount: schema.returns.refundAmount,
      createdAt: schema.returns.createdAt,
      processedAt: schema.returns.processedAt
    }).from(schema.returns)
      .innerJoin(schema.orders, eq(schema.returns.orderId, schema.orders.id))
      .where(dateFilter)
      .orderBy(desc(schema.returns.createdAt));

    const summary = await db.select({
      totalReturns: sql<number>`COUNT(*)`,
      totalRefunded: sql<number>`SUM(CASE WHEN ${schema.returns.status} = 'refunded' THEN ${schema.returns.refundAmount}::numeric ELSE 0 END)`,
      pendingReturns: sql<number>`COUNT(CASE WHEN ${schema.returns.status} = 'pending' THEN 1 END)`,
      approvedReturns: sql<number>`COUNT(CASE WHEN ${schema.returns.status} = 'approved' THEN 1 END)`
    }).from(schema.returns)
      .where(dateFilter);

    return {
      returns,
      summary: summary[0]
    };
  }

  // Coupon Usage Report
  async getCouponReport() {
    const coupons = await db.select({
      id: schema.coupons.id,
      code: schema.coupons.code,
      description: schema.coupons.description,
      type: schema.coupons.type,
      value: schema.coupons.value,
      usageCount: schema.coupons.usageCount,
      usageLimit: schema.coupons.usageLimit,
      validUntil: schema.coupons.validUntil,
      isActive: schema.coupons.isActive,
      totalDiscountGiven: sql<number>`
        ${schema.coupons.usageCount} * 
        CASE 
          WHEN ${schema.coupons.type} = 'fixed' THEN ${schema.coupons.value}::numeric
          ELSE 0 
        END
      `
    }).from(schema.coupons)
      .orderBy(desc(schema.coupons.usageCount));

    return coupons;
  }
}

export const adminService = new AdminService();