import type { Express } from "express";
import { createServer, type Server } from "http";
import { databaseStorage } from "./database-storage";
import { insertCartItemSchema } from "@shared/schema";
import { randomUUID } from "crypto";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import { setupAuth, isAuthenticated } from "./auth";
import { setupStripe } from "./stripe";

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

  // Newsletter signup
  app.post("/api/newsletter", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email || !email.includes("@")) {
        return res.status(400).json({ message: "Valid email is required" });
      }
      // In a real app, this would integrate with an email service
      res.json({ message: "Successfully subscribed to newsletter" });
    } catch (error) {
      res.status(500).json({ message: "Failed to subscribe to newsletter" });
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
      
      // Send welcome email and notification if SendGrid is configured
      if (process.env.SENDGRID_API_KEY) {
        const { sendWelcomeEmail, sendNewSubscriberNotification } = await import('./sendgrid');
        await sendWelcomeEmail(email, name);
        await sendNewSubscriberNotification(email);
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

  const httpServer = createServer(app);
  return httpServer;
}
