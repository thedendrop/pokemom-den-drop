import Stripe from "stripe";
import { databaseStorage } from "./database-storage";
import type { Express, RequestHandler } from "express";
import { isAuthenticated } from "./auth";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("Missing required Stripe secret: STRIPE_SECRET_KEY");
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-07-30.basil",
});

// Calculate order totals
export function calculateOrderTotals(items: any[]) {
  const subtotal = items.reduce((sum, item) => {
    return sum + (parseFloat(item.product.price) * item.quantity);
  }, 0);
  
  const tax = subtotal * 0.08; // 8% tax
  const shipping = subtotal > 50 ? 0 : 9.99; // Free shipping over $50
  const total = subtotal + tax + shipping;
  
  return {
    subtotal: subtotal.toFixed(2),
    tax: tax.toFixed(2),
    shipping: shipping.toFixed(2),
    total: total.toFixed(2),
  };
}

// Setup Stripe routes
export function setupStripe(app: Express) {
  // Create payment intent for checkout
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { sessionId, customerInfo, shippingAddress } = req.body;
      
      if (!sessionId) {
        return res.status(400).json({ message: "Session ID required" });
      }
      
      // Get cart items
      const cartItems = await databaseStorage.getCartItems(sessionId);
      
      if (cartItems.length === 0) {
        return res.status(400).json({ message: "Cart is empty" });
      }
      
      // Calculate totals
      const totals = calculateOrderTotals(cartItems);
      
      // Create or get customer
      let stripeCustomerId = null;
      if (req.session?.userId) {
        const user = await databaseStorage.getUserById(req.session.userId);
        if (user) {
          if (!user.stripeCustomerId) {
            const customer = await stripe.customers.create({
              email: customerInfo.email,
              name: `${customerInfo.firstName} ${customerInfo.lastName}`,
              phone: customerInfo.phone,
            });
            stripeCustomerId = customer.id;
            await databaseStorage.updateUserStripeCustomerId(user.id, customer.id);
          } else {
            stripeCustomerId = user.stripeCustomerId;
          }
        }
      }
      
      // Create payment intent
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(parseFloat(totals.total) * 100), // Convert to cents
        currency: "usd",
        customer: stripeCustomerId || undefined,
        metadata: {
          sessionId,
          userId: req.session?.userId || "",
        },
      });
      
      // Create order in pending status
      const orderNumber = `PKM${Date.now()}`;
      const order = await databaseStorage.createOrder({
        orderNumber,
        userId: req.session?.userId || null,
        customerEmail: customerInfo.email,
        customerName: `${customerInfo.firstName} ${customerInfo.lastName}`,
        customerPhone: customerInfo.phone,
        status: "pending",
        paymentStatus: "pending",
        paymentMethod: "card",
        stripePaymentIntentId: paymentIntent.id,
        subtotal: totals.subtotal,
        tax: totals.tax,
        shipping: totals.shipping,
        discount: "0",
        total: totals.total,
        shippingAddress: shippingAddress,
        billingAddress: shippingAddress, // Use shipping as billing for now
        notes: null,
      });
      
      // Create order items
      for (const cartItem of cartItems) {
        await databaseStorage.createOrderItem({
          orderId: order.id,
          productId: cartItem.productId,
          productName: cartItem.product.name,
          productSku: cartItem.product.sku,
          price: cartItem.product.price,
          quantity: cartItem.quantity,
          total: (parseFloat(cartItem.product.price) * cartItem.quantity).toFixed(2),
        });
        
        // Update inventory if tracking is enabled
        if (cartItem.product.trackInventory && cartItem.product.stockQuantity !== null) {
          await databaseStorage.updateProductStock(
            cartItem.productId,
            cartItem.product.stockQuantity - cartItem.quantity
          );
        }
      }
      
      res.json({ 
        clientSecret: paymentIntent.client_secret,
        orderId: order.id,
      });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ 
        message: "Error creating payment intent: " + error.message 
      });
    }
  });
  
  // Confirm payment completion
  app.post("/api/confirm-payment", async (req, res) => {
    try {
      const { paymentIntentId, orderId, sessionId } = req.body;
      
      if (!paymentIntentId || !orderId) {
        return res.status(400).json({ message: "Missing required parameters" });
      }
      
      // Verify payment with Stripe
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      
      if (paymentIntent.status === "succeeded") {
        // Update order status
        await databaseStorage.updateOrderPaymentStatus(orderId, "paid", "processing");
        
        // Get order details for email notifications
        const order = await databaseStorage.getOrderById(orderId);
        const orderItems = await databaseStorage.getOrderItems(orderId);
        
        if (order && orderItems) {
          try {
            // Send email notifications
            const { EmailService } = await import('./email-service');
            const emailService = new EmailService();
            
            // Send customer confirmation email
            await emailService.sendOrderConfirmation(order, orderItems);
            
            // Send admin notification email
            await emailService.sendAdminOrderNotification(order, orderItems);
            
            // Check for low stock and send alerts if needed
            for (const item of orderItems) {
              const products = await databaseStorage.getProducts();
              const product = products.find(p => p.id === item.productId);
              if (product && product.stockQuantity !== null && product.stockQuantity <= 5) {
                await emailService.sendLowStockAlert(product);
              }
            }
            
            console.log(`Email notifications sent for order ${order.orderNumber}`);
          } catch (emailError) {
            console.error('Error sending email notifications:', emailError);
            // Don't fail the order confirmation if emails fail
          }
        }
        
        // Clear cart
        if (sessionId) {
          await databaseStorage.clearCart(sessionId);
        }
        
        res.json({ 
          success: true, 
          message: "Payment confirmed",
          orderNumber: await databaseStorage.getOrderNumber(orderId),
        });
      } else {
        res.status(400).json({ 
          success: false, 
          message: "Payment not completed" 
        });
      }
    } catch (error: any) {
      console.error("Error confirming payment:", error);
      res.status(500).json({ 
        message: "Error confirming payment: " + error.message 
      });
    }
  });
  
  // Get order history for authenticated users
  app.get("/api/orders", isAuthenticated, async (req, res) => {
    try {
      const orders = await databaseStorage.getUserOrders(req.session.userId!);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });
  
  // Get order details
  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await databaseStorage.getOrderById(req.params.id);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      // Check authorization
      if (req.session?.userId && order.userId !== req.session.userId && req.session.userRole !== "admin") {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      const orderItems = await databaseStorage.getOrderItems(order.id);
      
      res.json({ ...order, items: orderItems });
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });
}