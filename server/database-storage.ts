import { db } from "./db";
import { eq, and, desc, ilike, or, gte, lte, sql } from "drizzle-orm";
import * as schema from "@shared/schema";
import type {
  Category, Product, CartItem, Testimonial, User, Order, OrderItem,
  Review, WishlistItem, Coupon, Address, Subscriber,
  InsertCategory, InsertProduct, InsertCartItem, InsertTestimonial,
  InsertUser, InsertOrder, InsertOrderItem, InsertReview,
  InsertWishlistItem, InsertCoupon, InsertAddress, InsertSubscriber
} from "@shared/schema";
import { IStorage } from "./storage";
import bcrypt from "bcryptjs";
import crypto from "crypto";

export interface CartItemWithProduct extends CartItem {
  product: Product;
}

export interface ProductWithCategory extends Product {
  category: Category | null;
}

export class DatabaseStorage implements IStorage {
  // Categories
  async getCategories(): Promise<Category[]> {
    return await db.select().from(schema.categories)
      .where(eq(schema.categories.isActive, true))
      .orderBy(schema.categories.displayOrder, schema.categories.name);
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await db.select().from(schema.categories)
      .where(and(
        eq(schema.categories.slug, slug),
        eq(schema.categories.isActive, true)
      ));
    return category;
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db.insert(schema.categories)
      .values(insertCategory)
      .returning();
    return category;
  }

  async updateCategory(id: string, data: Partial<InsertCategory>): Promise<Category> {
    const [category] = await db.update(schema.categories)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(schema.categories.id, id))
      .returning();
    return category;
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return await db.select().from(schema.products)
      .where(eq(schema.products.isActive, true))
      .orderBy(desc(schema.products.createdAt));
  }

  async getFeaturedProducts(): Promise<Product[]> {
    return await db.select().from(schema.products)
      .where(and(
        eq(schema.products.isActive, true),
        eq(schema.products.isFeatured, true)
      ))
      .limit(8);
  }

  async getProductsByCategory(categoryId: string): Promise<Product[]> {
    return await db.select().from(schema.products)
      .where(and(
        eq(schema.products.categoryId, categoryId),
        eq(schema.products.isActive, true)
      ))
      .orderBy(desc(schema.products.createdAt));
  }

  async getProductBySlug(slug: string): Promise<ProductWithCategory | undefined> {
    const result = await db.select({
      product: schema.products,
      category: schema.categories,
    })
    .from(schema.products)
    .leftJoin(schema.categories, eq(schema.products.categoryId, schema.categories.id))
    .where(and(
      eq(schema.products.slug, slug),
      eq(schema.products.isActive, true)
    ));
    
    if (result.length === 0) return undefined;
    
    return {
      ...result[0].product,
      category: result[0].category
    };
  }

  async searchProducts(query: string): Promise<Product[]> {
    return await db.select().from(schema.products)
      .where(and(
        eq(schema.products.isActive, true),
        or(
          ilike(schema.products.name, `%${query}%`),
          ilike(schema.products.description, `%${query}%`)
        )
      ))
      .limit(50);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const [product] = await db.insert(schema.products)
      .values(insertProduct)
      .returning();
    return product;
  }

  async updateProduct(id: string, data: Partial<InsertProduct>): Promise<Product> {
    const [product] = await db.update(schema.products)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(schema.products.id, id))
      .returning();
    return product;
  }

  async updateProductStock(productId: string, quantity: number): Promise<void> {
    await db.update(schema.products)
      .set({ 
        stockQuantity: sql`${schema.products.stockQuantity} - ${quantity}`,
        inStock: sql`${schema.products.stockQuantity} - ${quantity} > 0`,
        updatedAt: new Date()
      })
      .where(eq(schema.products.id, productId));
  }

  // Cart
  async getCartItems(sessionId: string): Promise<CartItemWithProduct[]> {
    const items = await db.select({
      cartItem: schema.cartItems,
      product: schema.products,
    })
    .from(schema.cartItems)
    .innerJoin(schema.products, eq(schema.cartItems.productId, schema.products.id))
    .where(eq(schema.cartItems.sessionId, sessionId));
    
    return items.map(item => ({
      ...item.cartItem,
      product: item.product
    }));
  }

  async addToCart(insertCartItem: InsertCartItem): Promise<CartItem> {
    // Check if item already exists in cart
    const [existingItem] = await db.select().from(schema.cartItems)
      .where(and(
        eq(schema.cartItems.productId, insertCartItem.productId),
        eq(schema.cartItems.sessionId, insertCartItem.sessionId)
      ));
    
    if (existingItem) {
      // Update quantity if item exists
      const [updated] = await db.update(schema.cartItems)
        .set({ 
          quantity: existingItem.quantity + (insertCartItem.quantity || 1),
          updatedAt: new Date()
        })
        .where(eq(schema.cartItems.id, existingItem.id))
        .returning();
      return updated;
    }
    
    // Create new cart item
    const [cartItem] = await db.insert(schema.cartItems)
      .values(insertCartItem)
      .returning();
    return cartItem;
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem | undefined> {
    const [cartItem] = await db.update(schema.cartItems)
      .set({ quantity, updatedAt: new Date() })
      .where(eq(schema.cartItems.id, id))
      .returning();
    return cartItem;
  }

  async removeFromCart(id: string): Promise<boolean> {
    const result = await db.delete(schema.cartItems)
      .where(eq(schema.cartItems.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async clearCart(sessionId: string): Promise<void> {
    await db.delete(schema.cartItems)
      .where(eq(schema.cartItems.sessionId, sessionId));
  }

  // Testimonials
  async getTestimonials(): Promise<Testimonial[]> {
    return await db.select().from(schema.testimonials)
      .where(eq(schema.testimonials.isPublished, true))
      .orderBy(desc(schema.testimonials.createdAt))
      .limit(10);
  }

  async createTestimonial(insertTestimonial: InsertTestimonial): Promise<Testimonial> {
    const [testimonial] = await db.insert(schema.testimonials)
      .values(insertTestimonial)
      .returning();
    return testimonial;
  }

  // Users
  async getUserById(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users)
      .where(eq(schema.users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users)
      .where(eq(schema.users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Hash password if provided
    if (insertUser.password) {
      insertUser.password = await bcrypt.hash(insertUser.password, 10);
    }
    
    const [user] = await db.insert(schema.users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User> {
    // Hash password if being updated
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    
    const [user] = await db.update(schema.users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(schema.users.id, id))
      .returning();
    return user;
  }

  async verifyPassword(email: string, password: string): Promise<User | null> {
    const user = await this.getUserByEmail(email);
    if (!user || !user.password) return null;
    
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return null;
    
    // Update last login
    await db.update(schema.users)
      .set({ lastLogin: new Date() })
      .where(eq(schema.users.id, user.id));
    
    return user;
  }

  async updateUserLastLogin(userId: string): Promise<void> {
    await db.update(schema.users)
      .set({ lastLogin: new Date() })
      .where(eq(schema.users.id, userId));
  }

  async updateUserStripeCustomerId(userId: string, stripeCustomerId: string): Promise<void> {
    await db.update(schema.users)
      .set({ stripeCustomerId, updatedAt: new Date() })
      .where(eq(schema.users.id, userId));
  }

  // Orders
  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`.toUpperCase();
    
    const [order] = await db.insert(schema.orders)
      .values({ ...insertOrder, orderNumber })
      .returning();
    return order;
  }

  async createOrderItem(insertOrderItem: InsertOrderItem): Promise<OrderItem> {
    const [orderItem] = await db.insert(schema.orderItems)
      .values(insertOrderItem)
      .returning();
    
    // Deduct inventory
    await db.update(schema.products)
      .set({
        stockQuantity: sql`${schema.products.stockQuantity} - ${insertOrderItem.quantity}`,
        updatedAt: new Date()
      })
      .where(eq(schema.products.id, insertOrderItem.productId));
    
    // Check if product is now out of stock or low stock
    const [product] = await db.select().from(schema.products)
      .where(eq(schema.products.id, insertOrderItem.productId));
    
    if (product && product.stockQuantity <= 0) {
      await db.update(schema.products)
        .set({ inStock: false })
        .where(eq(schema.products.id, insertOrderItem.productId));
    }
    
    return orderItem;
  }

  async getOrderById(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(schema.orders)
      .where(eq(schema.orders.id, id));
    return order;
  }

  async getOrderByNumber(orderNumber: string): Promise<Order | undefined> {
    const [order] = await db.select().from(schema.orders)
      .where(eq(schema.orders.orderNumber, orderNumber));
    return order;
  }

  async getOrdersByUser(userId: string): Promise<Order[]> {
    return await db.select().from(schema.orders)
      .where(eq(schema.orders.userId, userId))
      .orderBy(desc(schema.orders.createdAt));
  }

  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return await db.select().from(schema.orderItems)
      .where(eq(schema.orderItems.orderId, orderId));
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const updateData: any = { status, updatedAt: new Date() };
    
    if (status === 'shipped') {
      updateData.shippedAt = new Date();
    } else if (status === 'delivered') {
      updateData.deliveredAt = new Date();
    }
    
    const [order] = await db.update(schema.orders)
      .set(updateData)
      .where(eq(schema.orders.id, id))
      .returning();
    return order;
  }

  async updateOrderPaymentStatus(orderId: string, paymentStatus: string, orderStatus: string): Promise<void> {
    await db.update(schema.orders)
      .set({ 
        paymentStatus,
        status: orderStatus,
        updatedAt: new Date()
      })
      .where(eq(schema.orders.id, orderId));
  }

  async getOrderNumber(orderId: string): Promise<string | undefined> {
    const [order] = await db.select({ orderNumber: schema.orders.orderNumber })
      .from(schema.orders)
      .where(eq(schema.orders.id, orderId));
    return order?.orderNumber;
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    return await db.select().from(schema.orders)
      .where(eq(schema.orders.userId, userId))
      .orderBy(desc(schema.orders.createdAt));
  }

  // Reviews
  async getProductReviews(productId: string): Promise<Review[]> {
    return await db.select().from(schema.reviews)
      .where(and(
        eq(schema.reviews.productId, productId),
        eq(schema.reviews.isPublished, true)
      ))
      .orderBy(desc(schema.reviews.createdAt));
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const [review] = await db.insert(schema.reviews)
      .values(insertReview)
      .returning();
    
    // Update product rating and review count
    await this.updateProductRating(insertReview.productId);
    
    return review;
  }

  private async updateProductRating(productId: string): Promise<void> {
    const reviews = await db.select().from(schema.reviews)
      .where(and(
        eq(schema.reviews.productId, productId),
        eq(schema.reviews.isPublished, true)
      ));
    
    if (reviews.length > 0) {
      const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
      
      await db.update(schema.products)
        .set({
          rating: avgRating.toFixed(1),
          reviewCount: reviews.length,
          updatedAt: new Date()
        })
        .where(eq(schema.products.id, productId));
    }
  }

  // Wishlist
  async getWishlistItems(userId: string): Promise<WishlistItem[]> {
    return await db.select().from(schema.wishlistItems)
      .where(eq(schema.wishlistItems.userId, userId));
  }

  async addToWishlist(insertWishlistItem: InsertWishlistItem): Promise<WishlistItem> {
    // Check if already in wishlist
    const [existing] = await db.select().from(schema.wishlistItems)
      .where(and(
        eq(schema.wishlistItems.userId, insertWishlistItem.userId),
        eq(schema.wishlistItems.productId, insertWishlistItem.productId)
      ));
    
    if (existing) return existing;
    
    const [wishlistItem] = await db.insert(schema.wishlistItems)
      .values(insertWishlistItem)
      .returning();
    return wishlistItem;
  }

  async removeFromWishlist(userId: string, productId: string): Promise<boolean> {
    const result = await db.delete(schema.wishlistItems)
      .where(and(
        eq(schema.wishlistItems.userId, userId),
        eq(schema.wishlistItems.productId, productId)
      ));
    return (result.rowCount ?? 0) > 0;
  }

  // Coupons
  async getCouponByCode(code: string): Promise<Coupon | undefined> {
    const now = new Date();
    const [coupon] = await db.select().from(schema.coupons)
      .where(and(
        eq(schema.coupons.code, code),
        eq(schema.coupons.isActive, true)
      ));
    
    // Check validity date manually since Drizzle has issues with null date comparisons
    if (coupon && coupon.validUntil && coupon.validUntil < now) {
      return undefined;
    }
    
    return coupon;
  }

  async useCoupon(code: string): Promise<void> {
    await db.update(schema.coupons)
      .set({ usageCount: sql`${schema.coupons.usageCount} + 1` })
      .where(eq(schema.coupons.code, code));
  }

  // Newsletter
  async subscribeNewsletter(insertSubscriber: InsertSubscriber): Promise<Subscriber> {
    const [subscriber] = await db.insert(schema.subscribers)
      .values(insertSubscriber)
      .onConflictDoUpdate({
        target: schema.subscribers.email,
        set: { isActive: true, subscribedAt: new Date() }
      })
      .returning();
    return subscriber;
  }

  async unsubscribeNewsletter(email: string): Promise<boolean> {
    const result = await db.update(schema.subscribers)
      .set({ isActive: false, unsubscribedAt: new Date() })
      .where(eq(schema.subscribers.email, email));
    return (result.rowCount ?? 0) > 0;
  }

  async getSubscribers(): Promise<Subscriber[]> {
    return await db.select().from(schema.subscribers)
      .orderBy(desc(schema.subscribers.subscribedAt));
  }

  async getActiveSubscribers(): Promise<Subscriber[]> {
    return await db.select().from(schema.subscribers)
      .where(eq(schema.subscribers.isActive, true))
      .orderBy(desc(schema.subscribers.subscribedAt));
  }

  async getSubscriberByEmail(email: string): Promise<Subscriber | undefined> {
    const [subscriber] = await db.select().from(schema.subscribers)
      .where(eq(schema.subscribers.email, email));
    return subscriber;
  }

  // Addresses
  async getUserAddresses(userId: string): Promise<Address[]> {
    return await db.select().from(schema.addresses)
      .where(eq(schema.addresses.userId, userId))
      .orderBy(desc(schema.addresses.isDefault), desc(schema.addresses.createdAt));
  }

  async createAddress(insertAddress: InsertAddress): Promise<Address> {
    // If this is the default address, unset other defaults
    if (insertAddress.isDefault) {
      await db.update(schema.addresses)
        .set({ isDefault: false })
        .where(and(
          eq(schema.addresses.userId, insertAddress.userId),
          eq(schema.addresses.type, insertAddress.type || 'shipping')
        ));
    }
    
    const [address] = await db.insert(schema.addresses)
      .values(insertAddress)
      .returning();
    return address;
  }

  async updateAddress(id: string, data: Partial<InsertAddress>): Promise<Address> {
    const [address] = await db.update(schema.addresses)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(schema.addresses.id, id))
      .returning();
    return address;
  }

  async deleteAddress(id: string): Promise<boolean> {
    const result = await db.delete(schema.addresses)
      .where(eq(schema.addresses.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Password Reset Methods
  async createPasswordResetToken(userId: string): Promise<string> {
    // Generate secure token
    const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    
    // Token expires in 1 hour
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    
    // Mark any existing tokens as used
    await db.update(schema.passwordResets)
      .set({ used: true })
      .where(and(
        eq(schema.passwordResets.userId, userId),
        eq(schema.passwordResets.used, false)
      ));
    
    // Create new token
    await db.insert(schema.passwordResets)
      .values({
        userId,
        token,
        expiresAt
      });
    
    return token;
  }

  async validatePasswordResetToken(token: string): Promise<{ valid: boolean; userId?: string }> {
    const [resetRecord] = await db.select().from(schema.passwordResets)
      .where(and(
        eq(schema.passwordResets.token, token),
        eq(schema.passwordResets.used, false),
        gte(schema.passwordResets.expiresAt, new Date())
      ));
    
    if (!resetRecord) {
      return { valid: false };
    }
    
    return { valid: true, userId: resetRecord.userId };
  }

  async resetPassword(token: string, newPassword: string): Promise<boolean> {
    const validation = await this.validatePasswordResetToken(token);
    
    if (!validation.valid || !validation.userId) {
      return false;
    }
    
    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Update user password
    await db.update(schema.users)
      .set({ 
        password: hashedPassword,
        updatedAt: new Date()
      })
      .where(eq(schema.users.id, validation.userId));
    
    // Mark token as used
    await db.update(schema.passwordResets)
      .set({ used: true })
      .where(eq(schema.passwordResets.token, token));
    
    return true;
  }

  // Get recent orders for QuickBooks
  async getRecentOrders(limit: number = 10): Promise<schema.Order[]> {
    const orders = await db.select().from(schema.orders)
      .orderBy(desc(schema.orders.createdAt))
      .limit(limit);
    return orders;
  }

  // Inventory Management - Deduct stock when order is placed
  async deductInventory(orderItems: any[]): Promise<void> {
    for (const item of orderItems) {
      await db.update(schema.products)
        .set({
          stockQuantity: sql`${schema.products.stockQuantity} - ${item.quantity}`,
          updatedAt: new Date()
        })
        .where(eq(schema.products.id, item.productId));
      
      // Check if product is now out of stock
      const [product] = await db.select().from(schema.products)
        .where(eq(schema.products.id, item.productId));
      
      if (product && product.stockQuantity <= 0) {
        await db.update(schema.products)
          .set({ inStock: false })
          .where(eq(schema.products.id, item.productId));
      }
    }
  }

  // Statistics methods
  async getProductCount(): Promise<number> {
    const [result] = await db.select({ count: sql<number>`count(*)` }).from(schema.products);
    return result.count;
  }

  async getOrderCount(): Promise<number> {
    const [result] = await db.select({ count: sql<number>`count(*)` }).from(schema.orders);
    return result.count;
  }

  async getCustomerCount(): Promise<number> {
    const [result] = await db.select({ count: sql<number>`count(*)` })
      .from(schema.users)
      .where(eq(schema.users.role, 'customer'));
    return result.count;
  }
}

export const databaseStorage = new DatabaseStorage();