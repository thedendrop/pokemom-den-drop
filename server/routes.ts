import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./shopify-storage";
import { databaseStorage } from "./database-storage";
import { insertCartItemSchema } from "@shared/schema";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.get("/api/categories/:slug", async (req, res) => {
    try {
      const category = await storage.getCategoryBySlug(req.params.slug);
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
        products = await storage.getFeaturedProducts();
      } else if (category) {
        const categoryData = await storage.getCategoryBySlug(category as string);
        if (!categoryData) {
          return res.status(404).json({ message: "Category not found" });
        }
        products = await storage.getProductsByCategory(categoryData.id);
      } else {
        products = await storage.getProducts();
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
      const product = await storage.getProductBySlug(req.params.slug);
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
      const cartItems = await storage.getCartItems(sessionId);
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
      
      const cartItem = await storage.addToCart(cartItemData);
      res.status(201).json(cartItem);
    } catch (error) {
      res.status(400).json({ message: "Invalid cart item data" });
    }
  });

  app.put("/api/cart/:id", async (req, res) => {
    try {
      const { quantity } = req.body;
      const cartItem = await storage.updateCartItem(req.params.id, quantity);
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
      const success = await storage.removeFromCart(req.params.id);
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
      await storage.clearCart(sessionId);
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

  // Shopify connection status
  app.get("/api/shopify/status", async (req, res) => {
    try {
      const { shopifyService } = await import("./shopify");
      
      const domain = process.env.SHOPIFY_SHOP_DOMAIN;
      const hasToken = !!process.env.SHOPIFY_ACCESS_TOKEN;
      
      if (!domain || !hasToken) {
        return res.json({ 
          connected: false, 
          message: "Missing Shopify credentials",
          domain: domain ? "***" : "missing",
          token: hasToken ? "provided" : "missing"
        });
      }
      
      const connected = await shopifyService.testConnection();
      res.json({ 
        connected,
        message: connected ? "Successfully connected to Shopify" : "Failed to connect to Shopify",
        domain: domain.replace(/./g, '*').slice(0, 10) + "...",
        token: hasToken ? "provided" : "missing"
      });
    } catch (error) {
      res.status(500).json({ 
        connected: false, 
        message: `Connection error: ${error instanceof Error ? error.message : 'Unknown error'}` 
      });
    }
  });

  // Refresh Shopify data
  app.post("/api/shopify/refresh", async (req, res) => {
    try {
      const { product } = req.query;
      const { refreshProducts } = req.body;
      
      if (refreshProducts || product) {
        const result = await storage.refreshFromShopify(product as string);
        res.json({ 
          success: true, 
          message: product ? `Refreshed product: ${product}` : "All products refreshed from Shopify",
          ...result
        });
      } else {
        res.status(400).json({ message: "Specify refreshProducts=true in body or product query param" });
      }
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        message: `Refresh failed: ${error instanceof Error ? error.message : 'Unknown error'}` 
      });
    }
  });

  // Checkout - Create Shopify checkout session
  app.post("/api/create-checkout", async (req, res) => {
    try {
      const { sessionId } = req.body;
      if (!sessionId) {
        return res.status(400).json({ message: "Session ID is required" });
      }

      // Get cart items for this session
      const cartItems = await storage.getCartItems(sessionId);
      
      if (!cartItems || cartItems.length === 0) {
        return res.status(400).json({ message: "Cart is empty" });
      }

      // Import Shopify service
      const { shopifyService } = await import("./shopify");
      
      // Create checkout session with Shopify
      const checkoutUrl = await shopifyService.createCheckout(cartItems);
      
      if (!checkoutUrl) {
        return res.status(500).json({ message: "Unable to create checkout. Please contact support." });
      }

      console.log('Successfully created checkout URL:', checkoutUrl);
      res.json({ checkoutUrl });
    } catch (error) {
      console.error("Checkout creation error:", error);
      res.status(500).json({ 
        message: "Failed to create checkout session",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
