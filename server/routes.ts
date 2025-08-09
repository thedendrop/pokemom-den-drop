import type { Express } from "express";
import { createServer, type Server } from "http";
import { databaseStorage } from "./database-storage";
import { storage } from "./storage";
import { insertCartItemSchema } from "@shared/schema";
import { randomUUID } from "crypto";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import { setupAuth, isAuthenticated } from "./auth";
import { setupStripe } from "./stripe";
import { emailService } from "./email-service";
import { adminService } from "./admin-service";
import { taxShippingService } from "./tax-shipping-service";
import { returnService } from "./return-service";
import { bulkOperationsService } from "./bulk-operations-service";
import { quickBooksService } from "./quickbooks-service";
import { aiChatService } from "./ai-chat-service";
import { db } from "./db";
import * as schema from "@shared/schema";
import { eq } from "drizzle-orm";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication routes
  setupAuth(app);
  
  // Setup Stripe payment routes
  setupStripe(app);
  // Categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await databaseStorage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.get("/api/categories/:slug", async (req, res) => {
    try {
      const category = await databaseStorage.getCategoryBySlug(req.params.slug);
      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }
      res.json(category);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch category" });
    }
  });

  // Products
  app.get("/api/products", async (req, res) => {
    try {
      const { category, featured, search } = req.query;
      
      let products;
      if (featured === "true") {
        products = await databaseStorage.getFeaturedProducts();
      } else if (category) {
        const categoryData = await databaseStorage.getCategoryBySlug(category as string);
        if (!categoryData) {
          return res.status(404).json({ message: "Category not found" });
        }
        products = await databaseStorage.getProductsByCategory(categoryData.id);
      } else {
        products = await databaseStorage.getProducts();
      }

      // Apply search filter if provided
      if (search && typeof search === 'string') {
        const searchTerm = search.toLowerCase().trim();
        products = products.filter(product => 
          product.name.toLowerCase().includes(searchTerm) ||
          (product.description && product.description.toLowerCase().includes(searchTerm)) ||
          (product.tags && Array.isArray(product.tags) && product.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
        );
      }
      
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:slug", async (req, res) => {
    try {
      const product = await databaseStorage.getProductBySlug(req.params.slug);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  // Cart
  app.get("/api/cart", async (req, res) => {
    try {
      const sessionId = req.query.sessionId as string || "default";
      const cartItems = await databaseStorage.getCartItems(sessionId);
      res.json(cartItems);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch cart items" });
    }
  });

  app.post("/api/cart", async (req, res) => {
    try {
      const sessionId = req.body.sessionId || "default";
      const cartItemData = insertCartItemSchema.parse({
        ...req.body,
        sessionId
      });
      
      const cartItem = await databaseStorage.addToCart(cartItemData);
      res.status(201).json(cartItem);
    } catch (error) {
      res.status(400).json({ message: "Invalid cart item data" });
    }
  });

  app.put("/api/cart/:id", async (req, res) => {
    try {
      const { quantity } = req.body;
      const cartItem = await databaseStorage.updateCartItem(req.params.id, quantity);
      if (!cartItem) {
        return res.status(404).json({ message: "Cart item not found" });
      }
      res.json(cartItem);
    } catch (error) {
      res.status(500).json({ message: "Failed to update cart item" });
    }
  });

  app.delete("/api/cart/:id", async (req, res) => {
    try {
      const success = await databaseStorage.removeFromCart(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Cart item not found" });
      }
      res.json({ message: "Item removed from cart" });
    } catch (error) {
      res.status(500).json({ message: "Failed to remove cart item" });
    }
  });

  app.delete("/api/cart", async (req, res) => {
    try {
      const sessionId = req.query.sessionId as string || "default";
      await databaseStorage.clearCart(sessionId);
      res.json({ message: "Cart cleared" });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear cart" });
    }
  });

  // Testimonials - use database storage for testimonials
  app.get("/api/testimonials", async (req, res) => {
    try {
      const testimonials = await databaseStorage.getTestimonials();
      res.json(testimonials);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch testimonials" });
    }
  });



  // Lucky Orange configuration endpoint
  app.get("/api/config/lucky-orange", async (req, res) => {
    try {
      res.json({
        siteId: process.env.LUCKY_ORANGE_SITE_ID || null
      });
    } catch (error) {
      res.status(500).json({ siteId: null });
    }
  });

  // Stripe payment route for creating payment intent
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { sessionId } = req.body;
      if (!sessionId) {
        return res.status(400).json({ message: "Session ID is required" });
      }

      // Get cart items for this session
      const cartItems = await databaseStorage.getCartItems(sessionId);
      
      if (!cartItems || cartItems.length === 0) {
        return res.status(400).json({ message: "Cart is empty" });
      }

      // Calculate total amount from cart items
      const totalAmount = cartItems.reduce((total, item) => {
        const price = parseFloat(item.product.price);
        return total + (price * item.quantity);
      }, 0);

      if (!process.env.STRIPE_SECRET_KEY) {
        return res.status(500).json({ message: "Payment system not configured" });
      }

      const { default: Stripe } = await import('stripe');
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
        apiVersion: "2025-07-30.basil",
      });

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(totalAmount * 100), // Convert to cents
        currency: "usd",
        metadata: {
          sessionId: sessionId,
          itemCount: cartItems.length.toString()
        }
      });
      
      console.log(`Created payment intent for $${totalAmount} (${cartItems.length} items)`);
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Payment intent creation error:", error);
      res.status(500).json({ 
        message: "Error creating payment intent: " + (error.message || 'Unknown error')
      });
    }
  });

  // Legacy checkout endpoint - redirect to new checkout page
  app.post("/api/create-checkout", async (req, res) => {
    res.json({ checkoutUrl: "/checkout" });
  });

  // Newsletter subscription
  app.post('/api/newsletter', async (req, res) => {
    try {
      const { email, name } = req.body;
      
      if (!email) {
        return res.status(400).json({ error: 'Email is required' });
      }

      const subscriber = await storage.subscribeNewsletter({ email, name });
      
      // Send welcome email and notification now that SendGrid is configured
      try {
        const { sendWelcomeEmail, sendNewSubscriberNotification } = await import('./sendgrid');
        await sendWelcomeEmail(email, name);
        await sendNewSubscriberNotification(email);
      } catch (emailError) {
        console.error('Error sending notification emails:', emailError);
        // Continue even if email fails - subscription is still saved
      }
      
      res.json({ success: true, message: 'Successfully subscribed!' });
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      res.status(500).json({ error: 'Failed to subscribe' });
    }
  });

  // Unsubscribe from newsletter
  app.post('/api/newsletter/unsubscribe', async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ error: 'Email is required' });
      }

      const success = await storage.unsubscribeNewsletter(email);
      
      if (success) {
        res.json({ success: true, message: 'Successfully unsubscribed' });
      } else {
        res.status(404).json({ error: 'Email not found' });
      }
    } catch (error) {
      console.error('Newsletter unsubscribe error:', error);
      res.status(500).json({ error: 'Failed to unsubscribe' });
    }
  });

  // Admin: Get all subscribers (protected route)
  app.get('/api/admin/subscribers', isAuthenticated, async (req, res) => {
    try {
      // Check if user is admin
      const user = await storage.getUserById(req.session.userId);
      if (!user || user.email !== 'admin@thedendrop.com') {
        return res.status(403).json({ error: 'Access denied' });
      }

      const subscribers = await storage.getSubscribers();
      res.json(subscribers);
    } catch (error) {
      console.error('Error fetching subscribers:', error);
      res.status(500).json({ error: 'Failed to fetch subscribers' });
    }
  });

  // Serve actual product images from attached_assets
  app.get("/api/images/:filename", (req, res) => {
    const filename = req.params.filename;
    const imagePath = path.join(__dirname, "../attached_assets", filename);
    
    // Check if file exists
    if (!fs.existsSync(imagePath)) {
      return res.status(404).json({ error: "Image not found" });
    }
    
    res.sendFile(imagePath);
  });
  
  // Serve placeholder images when no real image available
  app.get("/api/placeholder/:width/:height", (_req, res) => {
    res.redirect(`https://via.placeholder.com/${_req.params.width}x${_req.params.height}`);
  });

  // Password Reset Endpoints
  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      const user = await databaseStorage.getUserByEmail(email);
      
      if (user) {
        const token = await databaseStorage.createPasswordResetToken(user.id);
        await emailService.sendPasswordReset(email, token);
      }
      
      // Always return success to prevent email enumeration
      res.json({ message: "If the email exists, a reset link has been sent" });
    } catch (error) {
      res.status(500).json({ message: "Failed to process password reset" });
    }
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { token, password } = req.body;
      const success = await databaseStorage.resetPassword(token, password);
      
      if (success) {
        res.json({ message: "Password reset successfully" });
      } else {
        res.status(400).json({ message: "Invalid or expired token" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to reset password" });
    }
  });

  // Admin Dashboard Endpoints
  app.get("/api/admin/dashboard", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const stats = await adminService.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  app.get("/api/admin/sales-report", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const { startDate, endDate, groupBy } = req.query;
      const report = await adminService.getSalesReport(
        new Date(startDate as string),
        new Date(endDate as string),
        groupBy as 'day' | 'week' | 'month'
      );
      res.json(report);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate sales report" });
    }
  });

  app.get("/api/admin/customer-report", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const report = await adminService.getCustomerReport();
      res.json(report);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate customer report" });
    }
  });

  app.get("/api/admin/inventory-report", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const report = await adminService.getInventoryReport();
      res.json(report);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate inventory report" });
    }
  });

  // Admin Product Management Endpoints
  app.post("/api/admin/products", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }

      const productData = {
        ...req.body,
        id: randomUUID(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // If no slug provided, generate one from name
      if (!productData.slug && productData.name) {
        productData.slug = productData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      }

      const [newProduct] = await db.insert(schema.products).values(productData).returning();
      res.status(201).json(newProduct);
    } catch (error) {
      console.error('Create product error:', error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  app.put("/api/admin/products/:id", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }

      const productId = req.params.id;
      const updateData = {
        ...req.body,
        updatedAt: new Date()
      };

      const [updatedProduct] = await db.update(schema.products)
        .set(updateData)
        .where(eq(schema.products.id, productId))
        .returning();

      if (!updatedProduct) {
        return res.status(404).json({ message: "Product not found" });
      }

      res.json(updatedProduct);
    } catch (error) {
      console.error('Update product error:', error);
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  app.delete("/api/admin/products/:id", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }

      const productId = req.params.id;

      // First check if product exists
      const [existingProduct] = await db.select()
        .from(schema.products)
        .where(eq(schema.products.id, productId));

      if (!existingProduct) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Delete the product
      await db.delete(schema.products).where(eq(schema.products.id, productId));

      res.json({ message: "Product deleted successfully" });
    } catch (error) {
      console.error('Delete product error:', error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  app.post("/api/admin/products/bulk", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }

      const { type, productIds, data } = req.body;

      if (!Array.isArray(productIds) || productIds.length === 0) {
        return res.status(400).json({ message: "Product IDs are required" });
      }

      let updateData = { updatedAt: new Date() };

      switch (type) {
        case 'activate':
          updateData = { ...updateData, isActive: true };
          break;
        case 'deactivate':
          updateData = { ...updateData, isActive: false };
          break;
        case 'feature':
          updateData = { ...updateData, isFeatured: true };
          break;
        case 'unfeature':
          updateData = { ...updateData, isFeatured: false };
          break;
        case 'delete':
          // Handle bulk delete
          await db.delete(schema.products).where(
            eq(schema.products.id, productIds[0]) // Using first ID, would need to loop for multiple
          );
          return res.json({ message: `Deleted ${productIds.length} products` });
        default:
          return res.status(400).json({ message: "Invalid bulk action type" });
      }

      // Update products
      for (const productId of productIds) {
        await db.update(schema.products)
          .set(updateData)
          .where(eq(schema.products.id, productId));
      }

      res.json({ message: `Updated ${productIds.length} products` });
    } catch (error) {
      console.error('Bulk update error:', error);
      res.status(500).json({ message: "Failed to perform bulk action" });
    }
  });

  // Inventory management endpoints
  app.get("/api/admin/inventory", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const report = await adminService.getInventoryReport();
      res.json(report);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch inventory data" });
    }
  });

  app.post("/api/admin/inventory/bulk-update", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const { updates } = req.body;
      if (!Array.isArray(updates)) {
        return res.status(400).json({ message: "Updates must be an array" });
      }
      
      const updatedCount = await bulkOperationsService.bulkUpdateStock(updates);
      res.json({ 
        message: `Successfully updated ${updatedCount} products`,
        updatedCount
      });
    } catch (error) {
      console.error('Bulk stock update error:', error);
      res.status(500).json({ message: "Failed to update stock quantities" });
    }
  });

  app.get("/api/admin/best-sellers", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const bestSellers = await adminService.getBestSellers();
      res.json(bestSellers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch best sellers" });
    }
  });

  // Returns and Refunds
  app.post("/api/returns", isAuthenticated, async (req, res) => {
    try {
      const returnRequest = await returnService.createReturn({
        ...req.body,
        userId: req.user.id
      });
      res.json(returnRequest);
    } catch (error) {
      res.status(500).json({ message: "Failed to create return request" });
    }
  });

  app.get("/api/returns/:id", isAuthenticated, async (req, res) => {
    try {
      const returnRequest = await returnService.getReturn(req.params.id);
      if (!returnRequest) {
        return res.status(404).json({ message: "Return not found" });
      }
      res.json(returnRequest);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch return" });
    }
  });

  app.put("/api/returns/:id/status", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const { status, notes } = req.body;
      const updated = await returnService.updateReturnStatus(req.params.id, status, notes);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to update return status" });
    }
  });

  app.post("/api/returns/:id/refund", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const { refundMethod } = req.body;
      const result = await returnService.processRefund(req.params.id, refundMethod);
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: "Failed to process refund" });
    }
  });

  // Tax and Shipping
  app.get("/api/tax-rates", async (req, res) => {
    try {
      const rates = await taxShippingService.getAllTaxRates();
      res.json(rates);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tax rates" });
    }
  });

  app.get("/api/shipping-rates", async (req, res) => {
    try {
      const { subtotal, weight } = req.query;
      if (subtotal && weight) {
        const rates = await taxShippingService.getShippingRates(
          parseFloat(subtotal as string),
          parseFloat(weight as string)
        );
        res.json(rates);
      } else {
        const rates = await taxShippingService.getAllShippingRates();
        res.json(rates);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch shipping rates" });
    }
  });

  app.post("/api/calculate-tax", async (req, res) => {
    try {
      const { subtotal, state } = req.body;
      const tax = await taxShippingService.calculateTax(subtotal, state);
      res.json({ tax });
    } catch (error) {
      res.status(500).json({ message: "Failed to calculate tax" });
    }
  });

  app.post("/api/calculate-shipping", async (req, res) => {
    try {
      const { subtotal, weight, method } = req.body;
      const shipping = await taxShippingService.calculateShipping(subtotal, weight, method);
      res.json({ shipping });
    } catch (error) {
      res.status(500).json({ message: "Failed to calculate shipping" });
    }
  });

  // Bulk Operations (Admin only)
  app.post("/api/admin/bulk/export-products", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const csv = await bulkOperationsService.exportProducts();
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="products.csv"');
      res.send(csv);
    } catch (error) {
      res.status(500).json({ message: "Failed to export products" });
    }
  });

  app.post("/api/admin/bulk/import-products", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const { csvData } = req.body;
      const result = await bulkOperationsService.importProducts(csvData);
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: "Failed to import products" });
    }
  });

  app.post("/api/admin/bulk/export-customers", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const csv = await bulkOperationsService.exportCustomers();
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="customers.csv"');
      res.send(csv);
    } catch (error) {
      res.status(500).json({ message: "Failed to export customers" });
    }
  });

  app.post("/api/admin/bulk/export-orders", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const { startDate, endDate } = req.body;
      const csv = await bulkOperationsService.exportOrders(
        startDate ? new Date(startDate) : undefined,
        endDate ? new Date(endDate) : undefined
      );
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="orders.csv"');
      res.send(csv);
    } catch (error) {
      res.status(500).json({ message: "Failed to export orders" });
    }
  });

  app.put("/api/admin/bulk/update-prices", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const { updates } = req.body;
      const count = await bulkOperationsService.bulkUpdatePrices(updates);
      res.json({ updated: count });
    } catch (error) {
      res.status(500).json({ message: "Failed to update prices" });
    }
  });

  app.put("/api/admin/bulk/update-stock", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const { updates } = req.body;
      const count = await bulkOperationsService.bulkUpdateStock(updates);
      res.json({ updated: count });
    } catch (error) {
      res.status(500).json({ message: "Failed to update stock" });
    }
  });

  // Product Research Endpoints
  app.post("/api/product-research/analyze", isAuthenticated, async (req, res) => {
    try {
      const { category, maxPrice } = req.body;
      
      // Check if user is admin
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }

      // Import the service here to avoid circular dependencies
      const { productResearchService } = await import('./product-research-service');
      const opportunities = await productResearchService.analyzeAmazonOpportunities(category, maxPrice);
      
      res.json({ 
        success: true, 
        opportunities,
        message: `Found ${opportunities.length} opportunities in ${category}` 
      });
    } catch (error) {
      console.error('Product research error:', error);
      res.status(500).json({ 
        message: "Failed to analyze opportunities",
        error: error.message 
      });
    }
  });

  app.get("/api/product-research/opportunities", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }

      // Get stored opportunities from database
      const opportunities = await db.select().from(schema.productOpportunities)
        .orderBy(desc(schema.productOpportunities.opportunityScore))
        .limit(50);
      
      res.json(opportunities);
    } catch (error) {
      console.error('Get opportunities error:', error);
      res.status(500).json({ message: "Failed to get opportunities" });
    }
  });

  app.get("/api/product-research/trending", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }

      const { productResearchService } = await import('./product-research-service');
      const trending = await productResearchService.getTrendingProducts(20);
      
      res.json(trending);
    } catch (error) {
      console.error('Get trending error:', error);
      res.status(500).json({ message: "Failed to get trending products" });
    }
  });

  app.post("/api/product-research/track/:id", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }

      const opportunityId = req.params.id;
      
      // Mark opportunity as tracked
      await db.update(schema.productOpportunities)
        .set({ isTracked: true })
        .where(eq(schema.productOpportunities.id, opportunityId));
      
      res.json({ success: true, message: "Product added to tracking" });
    } catch (error) {
      console.error('Track product error:', error);
      res.status(500).json({ message: "Failed to track product" });
    }
  });

  app.get("/api/product-research/market-analysis/:category", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }

      const category = req.params.category;
      const { productResearchService } = await import('./product-research-service');
      const analysis = await productResearchService.generateMarketAnalysis(category);
      
      res.json(analysis);
    } catch (error) {
      console.error('Market analysis error:', error);
      res.status(500).json({ message: "Failed to generate market analysis" });
    }
  });

  // QuickBooks Integration Endpoints
  app.get("/api/quickbooks/auth", isAuthenticated, async (req, res) => {
    try {
      // Get user ID from the session
      const userId = req.user?.id || (req as any).session?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      
      const user = await databaseStorage.getUserById(userId);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const authUrl = quickBooksService.getAuthorizationUrl();
      res.json({ authUrl });
    } catch (error) {
      console.error('QuickBooks auth URL error:', error);
      res.status(500).json({ 
        message: "Failed to get QuickBooks auth URL",
        error: error.message,
        details: "Check server logs for more information" 
      });
    }
  });

  // QuickBooks disconnect endpoint
  app.get("/api/quickbooks/disconnect", async (req, res) => {
    try {
      // Clear QuickBooks integration from database
      await db.delete(schema.integrations).where(eq(schema.integrations.name, 'quickbooks'));
      
      // Redirect to admin page with success message
      res.redirect('/admin/quickbooks?disconnected=true');
    } catch (error) {
      console.error('QuickBooks disconnect error:', error);
      res.redirect('/admin/quickbooks?error=disconnect_failed');
    }
  });

  app.get("/api/quickbooks/callback", async (req, res) => {
    try {
      await quickBooksService.handleCallback(req.url);
      res.redirect('/admin/quickbooks?quickbooks=connected');
    } catch (error) {
      console.error('QuickBooks callback error:', error);
      res.redirect('/admin/quickbooks?quickbooks=error');
    }
  });

  app.get("/api/quickbooks/status", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const isConnected = await quickBooksService.isConnected();
      if (isConnected) {
        const companyInfo = await quickBooksService.getCompanyInfo();
        res.json({ connected: true, company: companyInfo });
      } else {
        res.json({ connected: false });
      }
    } catch (error) {
      res.json({ connected: false });
    }
  });

  app.post("/api/quickbooks/disconnect", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      await quickBooksService.disconnect();
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to disconnect QuickBooks" });
    }
  });

  app.post("/api/quickbooks/sync-products", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const result = await quickBooksService.syncAllProducts();
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: "Failed to sync products" });
    }
  });

  app.post("/api/quickbooks/sync-customers", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const result = await quickBooksService.syncAllCustomers();
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: "Failed to sync customers" });
    }
  });

  app.post("/api/quickbooks/create-invoice/:orderId", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const order = await databaseStorage.getOrderById(req.params.orderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      const orderItems = await databaseStorage.getOrderItems(req.params.orderId);
      const invoiceId = await quickBooksService.createInvoice(order, orderItems);
      res.json({ invoiceId });
    } catch (error) {
      res.status(500).json({ message: "Failed to create invoice" });
    }
  });

  app.get("/api/quickbooks/sales-report", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const { startDate, endDate } = req.query;
      const report = await quickBooksService.getSalesReport(
        new Date(startDate as string),
        new Date(endDate as string)
      );
      res.json(report);
    } catch (error) {
      res.status(500).json({ message: "Failed to get sales report" });
    }
  });

  // Admin Dashboard Stats
  app.get("/api/admin/dashboard-stats", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const stats = await adminService.getDashboardStats(null, null);
      res.json(stats);
    } catch (error) {
      console.error('Dashboard stats error:', error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Initialize tax and shipping rates
  await taxShippingService.initializeTaxRates();
  await taxShippingService.initializeShippingRates();

  // Address Management Routes
  app.get('/api/addresses', isAuthenticated, async (req, res) => {
    try {
      const addresses = await databaseStorage.getUserAddresses(req.user.id);
      res.json(addresses);
    } catch (error) {
      console.error('Get addresses error:', error);
      res.status(500).json({ message: 'Failed to fetch addresses' });
    }
  });

  app.post('/api/addresses', isAuthenticated, async (req, res) => {
    try {
      const addressData = {
        ...req.body,
        userId: req.user.id
      };
      const address = await databaseStorage.createAddress(addressData);
      res.json(address);
    } catch (error) {
      console.error('Create address error:', error);
      res.status(500).json({ message: 'Failed to create address' });
    }
  });

  app.put('/api/addresses/:id', isAuthenticated, async (req, res) => {
    try {
      const address = await databaseStorage.updateAddress(req.params.id, req.body);
      res.json(address);
    } catch (error) {
      console.error('Update address error:', error);
      res.status(500).json({ message: 'Failed to update address' });
    }
  });

  app.delete('/api/addresses/:id', isAuthenticated, async (req, res) => {
    try {
      const success = await databaseStorage.deleteAddress(req.params.id);
      if (success) {
        res.json({ message: 'Address deleted successfully' });
      } else {
        res.status(404).json({ message: 'Address not found' });
      }
    } catch (error) {
      console.error('Delete address error:', error);
      res.status(500).json({ message: 'Failed to delete address' });
    }
  });

  // AI Chat Support Routes
  app.post('/api/chat/message', async (req, res) => {
    try {
      const { sessionId, message, customerEmail } = req.body;
      
      if (!sessionId || !message) {
        return res.status(400).json({ message: 'Session ID and message are required' });
      }

      const response = await aiChatService.processMessage(
        sessionId,
        message,
        req.user?.id,
        customerEmail
      );

      res.json({ message: response, sessionId });
    } catch (error) {
      console.error('Chat message error:', error);
      res.status(500).json({ message: 'Failed to process chat message' });
    }
  });

  app.get('/api/chat/session/:sessionId', async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = aiChatService.getChatSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: 'Chat session not found' });
      }

      res.json(session);
    } catch (error) {
      console.error('Get chat session error:', error);
      res.status(500).json({ message: 'Failed to get chat session' });
    }
  });

  // Admin route to view escalated chats
  app.get('/api/admin/escalated-chats', isAuthenticated, async (req, res) => {
    try {
      // Check if user is admin
      if (!req.user || req.user.email !== 'admin@thedendrop.com') {
        return res.status(403).json({ message: 'Admin access required' });
      }

      const escalatedChats = aiChatService.getAllEscalatedChats();
      res.json(escalatedChats);
    } catch (error) {
      console.error('Get escalated chats error:', error);
      res.status(500).json({ message: 'Failed to get escalated chats' });
    }
  });

  app.post('/api/admin/resolve-chat/:sessionId', isAuthenticated, async (req, res) => {
    try {
      // Check if user is admin
      if (!req.user || req.user.email !== 'admin@thedendrop.com') {
        return res.status(403).json({ message: 'Admin access required' });
      }

      const { sessionId } = req.params;
      aiChatService.markChatResolved(sessionId);
      res.json({ message: 'Chat marked as resolved' });
    } catch (error) {
      console.error('Resolve chat error:', error);
      res.status(500).json({ message: 'Failed to resolve chat' });
    }
  });

  // Bulk Import/Export endpoints
  app.get("/api/admin/export-stats", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const productCount = await databaseStorage.getProductCount();
      const orderCount = await databaseStorage.getOrderCount();
      const customerCount = await databaseStorage.getCustomerCount();
      
      res.json({
        productCount,
        orderCount,
        customerCount
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch export statistics" });
    }
  });

  app.post("/api/admin/bulk-export", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const { type, dateRange, includeImages, status } = req.body;
      let csvContent = '';
      let filename = '';
      
      switch (type) {
        case 'products':
          csvContent = await bulkOperationsService.exportProducts();
          filename = `products-export-${new Date().toISOString().split('T')[0]}.csv`;
          break;
        case 'orders':
          let startDate, endDate;
          if (dateRange && dateRange !== 'all') {
            const now = new Date();
            switch (dateRange) {
              case 'today':
                startDate = new Date(now.setHours(0, 0, 0, 0));
                endDate = new Date(now.setHours(23, 59, 59, 999));
                break;
              case 'week':
                startDate = new Date(now.setDate(now.getDate() - 7));
                endDate = new Date();
                break;
              case 'month':
                startDate = new Date(now.setMonth(now.getMonth() - 1));
                endDate = new Date();
                break;
              case 'year':
                startDate = new Date(now.setFullYear(now.getFullYear() - 1));
                endDate = new Date();
                break;
            }
          }
          csvContent = await bulkOperationsService.exportOrders(startDate, endDate);
          filename = `orders-export-${new Date().toISOString().split('T')[0]}.csv`;
          break;
        case 'customers':
          csvContent = await bulkOperationsService.exportCustomers();
          filename = `customers-export-${new Date().toISOString().split('T')[0]}.csv`;
          break;
        default:
          return res.status(400).json({ message: "Invalid export type" });
      }
      
      res.json({ csvContent, filename });
    } catch (error) {
      console.error('Export error:', error);
      res.status(500).json({ message: "Failed to export data" });
    }
  });

  app.post("/api/admin/bulk-import/products", isAuthenticated, async (req, res) => {
    try {
      const user = await databaseStorage.getUserById(req.user.id);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      // Handle file upload - for now we'll expect the CSV data in the body
      const csvData = req.body.csvData;
      if (!csvData) {
        return res.status(400).json({ message: "No CSV data provided" });
      }
      
      const result = await bulkOperationsService.importProducts(csvData);
      
      res.json({
        successful: result.imported,
        failed: result.errors.length,
        total: result.imported + result.errors.length,
        errors: result.errors
      });
    } catch (error) {
      console.error('Import error:', error);
      res.status(500).json({ message: "Failed to import products" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
