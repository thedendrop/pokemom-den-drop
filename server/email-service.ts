import sgMail from '@sendgrid/mail';
import { db } from './db';
import * as schema from '@shared/schema';
import { eq } from 'drizzle-orm';

// Initialize SendGrid with API key
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

export class EmailService {
  private from = 'noreply@thedendrop.com';
  private adminEmail = 'admin@thedendrop.com';
  
  // Send order confirmation email
  async sendOrderConfirmation(order: any, orderItems: any[]): Promise<void> {
    if (!process.env.SENDGRID_API_KEY) {
      console.log('SendGrid not configured - skipping order confirmation email');
      return;
    }

    const itemsHtml = orderItems.map(item => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.productName}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">$${item.price}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">$${item.total}</td>
      </tr>
    `).join('');

    const msg = {
      to: order.customerEmail,
      from: this.from,
      subject: `Order Confirmation - ${order.orderNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #7c3aed;">Thank you for your order!</h1>
          <p>Hi ${order.customerName},</p>
          <p>Your order has been received and is being processed. Here are your order details:</p>
          
          <h2>Order Number: ${order.orderNumber}</h2>
          <p>Order Date: ${new Date(order.createdAt).toLocaleDateString()}</p>
          
          <h3>Order Items:</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="padding: 10px; text-align: left;">Product</th>
                <th style="padding: 10px; text-align: center;">Quantity</th>
                <th style="padding: 10px; text-align: right;">Price</th>
                <th style="padding: 10px; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="3" style="padding: 10px; text-align: right;"><strong>Subtotal:</strong></td>
                <td style="padding: 10px; text-align: right;">$${order.subtotal}</td>
              </tr>
              <tr>
                <td colspan="3" style="padding: 10px; text-align: right;"><strong>Tax:</strong></td>
                <td style="padding: 10px; text-align: right;">$${order.tax}</td>
              </tr>
              <tr>
                <td colspan="3" style="padding: 10px; text-align: right;"><strong>Shipping:</strong></td>
                <td style="padding: 10px; text-align: right;">$${order.shipping}</td>
              </tr>
              <tr style="background-color: #f3f4f6;">
                <td colspan="3" style="padding: 10px; text-align: right;"><strong>Total:</strong></td>
                <td style="padding: 10px; text-align: right;"><strong>$${order.total}</strong></td>
              </tr>
            </tfoot>
          </table>
          
          <h3>Shipping Address:</h3>
          <p>${JSON.parse(order.shippingAddress || '{}').address || 'Address details'}</p>
          
          <p style="margin-top: 30px;">If you have any questions about your order, please contact us at support@thedendrop.com</p>
          
          <p>Thank you for shopping with The Den Drop!</p>
        </div>
      `
    };

    try {
      await sgMail.send(msg);
      console.log(`Order confirmation email sent to ${order.customerEmail}`);
    } catch (error) {
      console.error('Error sending order confirmation:', error);
      throw error;
    }
  }

  // Send order status update email
  async sendOrderStatusUpdate(order: any, newStatus: string): Promise<void> {
    if (!process.env.SENDGRID_API_KEY) {
      console.log('SendGrid not configured - skipping status update email');
      return;
    }

    const statusMessages: { [key: string]: string } = {
      'processing': 'Your order is being processed.',
      'shipped': 'Your order has been shipped!',
      'delivered': 'Your order has been delivered.',
      'cancelled': 'Your order has been cancelled.',
      'refunded': 'Your order has been refunded.'
    };

    const msg = {
      to: order.customerEmail,
      from: this.from,
      subject: `Order ${order.orderNumber} - Status Update`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #7c3aed;">Order Status Update</h1>
          <p>Hi ${order.customerName},</p>
          
          <p>${statusMessages[newStatus] || `Your order status has been updated to: ${newStatus}`}</p>
          
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Order Details:</h3>
            <p><strong>Order Number:</strong> ${order.orderNumber}</p>
            <p><strong>Status:</strong> ${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}</p>
            ${order.trackingNumber ? `<p><strong>Tracking Number:</strong> ${order.trackingNumber}</p>` : ''}
          </div>
          
          <p>You can track your order status by logging into your account at thedendrop.com</p>
          
          <p>Thank you for shopping with The Den Drop!</p>
        </div>
      `
    };

    try {
      await sgMail.send(msg);
      console.log(`Status update email sent to ${order.customerEmail}`);
    } catch (error) {
      console.error('Error sending status update:', error);
    }
  }

  // Send password reset email
  async sendPasswordReset(email: string, token: string): Promise<void> {
    if (!process.env.SENDGRID_API_KEY) {
      console.log('SendGrid not configured - skipping password reset email');
      return;
    }

    const resetUrl = `https://thedendrop.com/reset-password?token=${token}`;

    const msg = {
      to: email,
      from: this.from,
      subject: 'Password Reset Request - The Den Drop',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #7c3aed;">Password Reset Request</h1>
          <p>We received a request to reset your password. Click the link below to create a new password:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #7c3aed; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">Reset Password</a>
          </div>
          
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all;">${resetUrl}</p>
          
          <p style="color: #666; font-size: 14px;">This link will expire in 1 hour for security reasons.</p>
          
          <p>If you didn't request a password reset, please ignore this email.</p>
          
          <p>Thank you,<br>The Den Drop Team</p>
        </div>
      `
    };

    try {
      await sgMail.send(msg);
      console.log(`Password reset email sent to ${email}`);
    } catch (error) {
      console.error('Error sending password reset:', error);
      throw error;
    }
  }

  // Send admin notification for new orders
  async sendAdminOrderNotification(order: any, orderItems: any[]): Promise<void> {
    if (!process.env.SENDGRID_API_KEY) {
      console.log('SendGrid not configured - skipping admin notification');
      return;
    }

    const itemsHtml = orderItems.map(item => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.productName}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">$${item.price}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">$${item.total}</td>
      </tr>
    `).join('');

    const msg = {
      to: this.adminEmail,
      from: this.from,
      subject: `🎉 NEW ORDER: ${order.orderNumber} - $${order.total}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #7c3aed; background-color: #f3f4f6; padding: 20px; text-align: center;">🎉 NEW ORDER RECEIVED!</h1>
          
          <div style="background-color: #ecfdf5; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin-top: 0; color: #065f46;">Order: ${order.orderNumber}</h2>
            <p><strong>Total:</strong> <span style="color: #059669; font-size: 18px;">$${order.total}</span></p>
            <p><strong>Customer:</strong> ${order.customerName} (${order.customerEmail})</p>
            <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleString()}</p>
            <p><strong>Payment Status:</strong> ${order.status || 'Paid'}</p>
          </div>
          
          <h3>Items Ordered:</h3>
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="padding: 10px; text-align: left;">Product</th>
                <th style="padding: 10px; text-align: center;">Qty</th>
                <th style="padding: 10px; text-align: right;">Price</th>
                <th style="padding: 10px; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>
          
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px;">
            <h3>Shipping Address:</h3>
            <p>${JSON.parse(order.shippingAddress || '{}').address || 'Address details to be updated'}</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://thedendrop.com/admin" style="background-color: #7c3aed; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">View in Admin Dashboard</a>
          </div>
          
          <p style="color: #666; font-size: 14px;">This notification was sent to ${this.adminEmail} for order management.</p>
        </div>
      `
    };

    try {
      await sgMail.send(msg);
      console.log(`Admin order notification sent for ${order.orderNumber}`);
    } catch (error) {
      console.error('Error sending admin notification:', error);
    }
  }

  // Send low stock alert to admin
  async sendLowStockAlert(product: any): Promise<void> {
    if (!process.env.SENDGRID_API_KEY) {
      console.log('SendGrid not configured - skipping low stock alert');
      return;
    }

    const msg = {
      to: this.adminEmail,
      from: this.from,
      subject: `⚠️ LOW STOCK ALERT: ${product.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #dc2626; background-color: #fef2f2; padding: 20px; text-align: center;">⚠️ LOW STOCK ALERT</h1>
          
          <div style="background-color: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin-top: 0; color: #92400e;">${product.name}</h2>
            <p><strong>Current Stock:</strong> <span style="color: #dc2626; font-size: 18px;">${product.stockQuantity} units</span></p>
            <p><strong>Product ID:</strong> ${product.id}</p>
            <p><strong>Price:</strong> $${product.price}</p>
          </div>
          
          ${product.stockQuantity === 0 ? 
            '<p style="color: #dc2626; font-weight: bold;">🚨 PRODUCT IS NOW OUT OF STOCK</p>' : 
            '<p>Consider restocking this popular item soon.</p>'
          }
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://thedendrop.com/admin" style="background-color: #dc2626; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">Manage Inventory</a>
          </div>
        </div>
      `
    };

    try {
      await sgMail.send(msg);
      console.log(`Low stock alert sent for ${product.name}`);
    } catch (error) {
      console.error('Error sending low stock alert:', error);
    }
  }

  // Send welcome email to new subscribers
  async sendWelcomeEmail(email: string, name?: string): Promise<void> {
    if (!process.env.SENDGRID_API_KEY) {
      console.log('SendGrid not configured - skipping welcome email');
      return;
    }

    const msg = {
      to: email,
      from: this.from,
      subject: 'Welcome to The Den Drop!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #7c3aed;">Welcome to The Den Drop!</h1>
          <p>Hi ${name || 'Pokémom Trainer'},</p>
          
          <p>Thank you for subscribing to our newsletter! You're now part of our amazing community of Pokémom enthusiasts.</p>
          
          <h2>What to Expect:</h2>
          <ul>
            <li>🎁 Exclusive deals and early access to new mystery boxes</li>
            <li>🎮 Special Pokémom gaming tips and tricks</li>
            <li>📦 First look at new products and collections</li>
            <li>🎉 Birthday surprises and seasonal promotions</li>
          </ul>
          
          <p>As a welcome gift, enjoy <strong>10% off</strong> your first order with code: <strong>WELCOME10</strong></p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://thedendrop.com" style="background-color: #7c3aed; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">Shop Now</a>
          </div>
          
          <p>Happy shopping!<br>The Den Drop Team</p>
        </div>
      `
    };

    try {
      await sgMail.send(msg);
      console.log(`Welcome email sent to ${email}`);
    } catch (error) {
      console.error('Error sending welcome email:', error);
    }
  }

  // Send return approved email
  async sendReturnApproved(returnRequest: any, user: any): Promise<void> {
    if (!process.env.SENDGRID_API_KEY) {
      console.log('SendGrid not configured - skipping return approved email');
      return;
    }

    const msg = {
      to: user.email,
      from: this.from,
      subject: `Return Approved - ${returnRequest.returnNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #7c3aed;">Return Request Approved</h1>
          <p>Hi ${user.firstName || 'Customer'},</p>
          
          <p>Good news! Your return request has been approved.</p>
          
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Return Details:</h3>
            <p><strong>Return Number:</strong> ${returnRequest.returnNumber}</p>
            <p><strong>Refund Amount:</strong> $${returnRequest.refundAmount}</p>
            <p><strong>Status:</strong> Approved</p>
          </div>
          
          <h3>Next Steps:</h3>
          <ol>
            <li>Pack the items securely in the original packaging if available</li>
            <li>Include the return number on the package</li>
            <li>Ship to: The Den Drop Returns, [Return Address]</li>
            <li>Once we receive the items, your refund will be processed within 3-5 business days</li>
          </ol>
          
          <p>If you have any questions, please contact us at support@thedendrop.com</p>
          
          <p>Thank you,<br>The Den Drop Team</p>
        </div>
      `
    };

    try {
      await sgMail.send(msg);
      console.log(`Return approved email sent to ${user.email}`);
    } catch (error) {
      console.error('Error sending return approved email:', error);
    }
  }

  // Send low stock alert to admin
  async sendLowStockAlert(product: any): Promise<void> {
    if (!process.env.SENDGRID_API_KEY) {
      console.log('SendGrid not configured - skipping low stock alert');
      return;
    }

    const msg = {
      to: this.adminEmail,
      from: this.from,
      subject: `Low Stock Alert - ${product.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #dc2626;">Low Stock Alert</h1>
          
          <p>The following product is running low on stock:</p>
          
          <div style="background-color: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626;">
            <h3 style="margin-top: 0; color: #dc2626;">${product.name}</h3>
            <p><strong>SKU:</strong> ${product.sku || 'N/A'}</p>
            <p><strong>Current Stock:</strong> ${product.stockQuantity}</p>
            <p><strong>Low Stock Threshold:</strong> ${product.lowStockThreshold}</p>
            <p><strong>Price:</strong> $${product.price}</p>
          </div>
          
          <p>Please restock this item as soon as possible to avoid stockouts.</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://thedendrop.com/admin/inventory" style="background-color: #dc2626; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">View Inventory</a>
          </div>
        </div>
      `
    };

    try {
      await sgMail.send(msg);
      console.log(`Low stock alert sent for ${product.name}`);
    } catch (error) {
      console.error('Error sending low stock alert:', error);
    }
  }

  // Send abandoned cart reminder
  async sendAbandonedCartReminder(user: any, cartItems: any[]): Promise<void> {
    if (!process.env.SENDGRID_API_KEY || !user.email) {
      console.log('SendGrid not configured or no user email - skipping abandoned cart email');
      return;
    }

    const itemsHtml = cartItems.map(item => `
      <div style="border-bottom: 1px solid #e5e7eb; padding: 15px 0;">
        <h4 style="margin: 0 0 5px 0;">${item.productName}</h4>
        <p style="margin: 5px 0; color: #666;">Quantity: ${item.quantity}</p>
        <p style="margin: 5px 0; font-weight: bold;">$${item.price}</p>
      </div>
    `).join('');

    const msg = {
      to: user.email,
      from: this.from,
      subject: 'You left something special behind! 🛒',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #7c3aed;">Your cart is waiting for you!</h1>
          <p>Hi ${user.firstName || 'Pokémom Trainer'},</p>
          
          <p>We noticed you left some amazing items in your cart. Don't miss out on these Pokémom treasures!</p>
          
          <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Items in Your Cart:</h3>
            ${itemsHtml}
          </div>
          
          <p><strong>Complete your purchase in the next 24 hours and get FREE shipping!</strong></p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://thedendrop.com/cart" style="background-color: #7c3aed; color: white; padding: 15px 40px; text-decoration: none; border-radius: 6px; display: inline-block; font-size: 18px;">Complete My Order</a>
          </div>
          
          <p style="color: #666; font-size: 14px;">This offer expires soon. Items in your cart are not reserved and may sell out.</p>
          
          <p>Happy shopping!<br>The Den Drop Team</p>
        </div>
      `
    };

    try {
      await sgMail.send(msg);
      console.log(`Abandoned cart reminder sent to ${user.email}`);
    } catch (error) {
      console.error('Error sending abandoned cart reminder:', error);
    }
  }
}

export const emailService = new EmailService();