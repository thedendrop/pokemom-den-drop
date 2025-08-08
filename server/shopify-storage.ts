import { type Category, type Product, type CartItem, type Testimonial, type InsertCategory, type InsertProduct, type InsertCartItem, type InsertTestimonial, type CartItemWithProduct, type ProductWithCategory } from "@shared/schema";
import { randomUUID } from "crypto";
import { shopifyService } from "./shopify";

export interface IStorage {
  // Categories
  getCategories(): Promise<Category[]>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Products
  getProducts(): Promise<Product[]>;
  getFeaturedProducts(): Promise<Product[]>;
  getProductsByCategory(categoryId: string): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<ProductWithCategory | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;

  // Cart
  getCartItems(sessionId: string): Promise<CartItemWithProduct[]>;
  addToCart(cartItem: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: string, quantity: number): Promise<CartItem | undefined>;
  removeFromCart(id: string): Promise<boolean>;
  clearCart(sessionId: string): Promise<boolean>;

  // Testimonials
  getTestimonials(): Promise<Testimonial[]>;
  createTestimonial(testimonial: InsertTestimonial): Promise<Testimonial>;
  
  // Shopify refresh
  refreshFromShopify(productName?: string): Promise<{ refreshed: number, found?: any }>;
}

export class ShopifyStorage implements IStorage {
  private categories: Map<string, Category>;
  private products: Map<string, Product>;
  private cartItems: Map<string, CartItem>;
  private testimonials: Map<string, Testimonial>;
  private isInitialized: boolean = false;

  constructor() {
    this.categories = new Map();
    this.products = new Map();
    this.cartItems = new Map();
    this.testimonials = new Map();
    this.initializeData();
  }

  private async initializeData() {
    if (this.isInitialized) return;
    
    try {
      // Try to load from Shopify first
      const connected = await shopifyService.testConnection();
      if (connected) {
        console.log('✅ Connected to Shopify - loading your store data...');
        await this.loadShopifyData();
      } else {
        console.log('📝 Using sample data - add Shopify credentials to load your store');
        this.seedData();
      }
    } catch (error) {
      console.log('📝 Using sample data - Shopify connection failed:', error);
      this.seedData();
    }
    
    this.isInitialized = true;
  }

  private async ensureInitialized() {
    if (!this.isInitialized) {
      await this.initializeData();
    }
  }

  private async loadShopifyData() {
    try {
      // Load collections (categories)
      const shopifyCollections = await shopifyService.getCollections();
      const categories = shopifyCollections.map(col => shopifyService.convertCollection(col));
      
      // Add some default categories if none exist
      if (categories.length === 0) {
        categories.push({
          id: randomUUID(),
          name: "All Products",
          slug: "all-products",
          description: "All available products",
          imageUrl: ""
        });
      }
      
      categories.forEach(cat => this.categories.set(cat.id, cat));
      console.log(`📦 Loaded ${categories.length} categories from Shopify`);

      // Load products with proper collection associations
      const allProducts = await shopifyService.getProductsWithCollections();
      
      // Filter out Charizard products
      const products = allProducts.filter(product => {
        const productName = product.name?.toLowerCase() || '';
        if (productName.includes('charizard')) {
          console.log(`🚫 Filtered out Charizard product: ${product.name}`);
          return false;
        }
        return true;
      });
      
      products.forEach(prod => this.products.set(prod.id, prod));
      console.log(`🛍️ Loaded ${products.length} products from Shopify (${allProducts.length - products.length} filtered out)`);

      // Load sample testimonials (since Shopify doesn't have these by default)
      this.seedTestimonials();
      
    } catch (error) {
      console.error('Failed to load Shopify data:', error);
      this.seedData(); // Fallback to sample data
    }
  }

  private seedTestimonials() {
    const testimonials = [
      {
        id: randomUUID(),
        name: "Jessica R.",
        title: "Amazing Quality",
        content: "The products are exactly as described and the quality exceeded my expectations. Fast shipping too!",
        rating: 5
      },
      {
        id: randomUUID(),
        name: "Michael T.",
        title: "Great Customer Service",
        content: "Had a question about my order and the support team was incredibly helpful. Will definitely shop here again!",
        rating: 5
      },
      {
        id: randomUUID(),
        name: "Sarah K.",
        title: "Love This Store",
        content: "Found exactly what I was looking for at a great price. The website is easy to use and checkout was smooth.",
        rating: 5
      }
    ];

    testimonials.forEach(test => this.testimonials.set(test.id, test));
  }

  private seedData() {
    // Seed categories
    const categories = [
      {
        id: randomUUID(),
        name: "Pokémom Mystery Boxes",
        slug: "mystery-boxes",
        description: "Make your child's day unforgettable with our surprise-filled mystery boxes",
        imageUrl: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
      },
      {
        id: randomUUID(),
        name: "Accessories & Toys",
        slug: "accessories-toys",
        description: "Collectible figures, plush toys, and fun accessories for every trainer",
        imageUrl: "https://pixabay.com/get/g3bafc8e61a265e01bde150e09215ea97ab29950e3b71deddd2f1881920f5e0971219d83bf18a729523e037ba15564b0b29863b5a631c2f490579695ccdeb5f8e_1280.jpg"
      },
      {
        id: randomUUID(),
        name: "Birthday Goodie Bags",
        slug: "birthday-bags",
        description: "Pre-filled Pokémom-themed goodie bags to make birthdays extra magical",
        imageUrl: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
      },
      {
        id: randomUUID(),
        name: "Pokémom Stationery",
        slug: "stationery",
        description: "Cute & collectible school supplies to make learning more fun",
        imageUrl: "https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
      }
    ];

    categories.forEach(cat => this.categories.set(cat.id, cat));

    // Seed products
    const mysteryBoxCat = categories[0];
    const toysCat = categories[1];
    const birthdayCat = categories[2];
    const stationeryCat = categories[3];

    const products = [
      {
        id: randomUUID(),
        name: "Pokémom Back to School Mystery Kit",
        slug: "back-to-school-mystery-kit",
        description: "Fan-inspired gift box for kids ages 5-10. Packed with cards, collectibles, and school supplies!",
        price: "24.99",
        originalPrice: "29.99",
        imageUrl: "https://pixabay.com/get/g10273a643982f13c7eeca21ec9f410f4a9329bf676441ac2342c21211f210328d460e9ce40183204a89e9ef689641a78b1a24ca85f91ee12bd97be47455d79b7_1280.jpg",
        categoryId: mysteryBoxCat.id,
        inStock: true,
        rating: "4.9",
        reviewCount: 127,
        isFeatured: true,
        isNew: false,
        isBestseller: true,
        tags: ["mystery", "back-to-school", "cards"]
      },
      {
        id: randomUUID(),
        name: "Ultimate Mystery Adventure Box",
        slug: "ultimate-mystery-adventure-box",
        description: "Our biggest mystery box filled with toys, cards, stickers, and exclusive collectibles!",
        price: "39.99",
        originalPrice: "49.99",
        imageUrl: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        categoryId: mysteryBoxCat.id,
        inStock: true,
        rating: "4.8",
        reviewCount: 89,
        isFeatured: true,
        isNew: true,
        isBestseller: false,
        tags: ["mystery", "premium", "collectibles"]
      },
      {
        id: randomUUID(),
        name: "Pokémom Plush Collection Set",
        slug: "plush-collection-set",
        description: "Soft and cuddly characters perfect for bedtime adventures. Set of 3 adorable plush toys.",
        price: "34.99",
        originalPrice: null,
        imageUrl: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        categoryId: toysCat.id,
        inStock: true,
        rating: "4.8",
        reviewCount: 89,
        isFeatured: true,
        isNew: true,
        isBestseller: false,
        tags: ["plush", "soft", "bedtime"]
      }
    ];

    products.forEach(prod => this.products.set(prod.id, prod));

    // Also seed testimonials
    this.seedTestimonials();
  }

  async getCategories(): Promise<Category[]> {
    await this.ensureInitialized();
    return Array.from(this.categories.values());
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    await this.ensureInitialized();
    return Array.from(this.categories.values()).find(cat => cat.slug === slug);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const category: Category = { 
      ...insertCategory, 
      id,
      description: insertCategory.description || null,
      imageUrl: insertCategory.imageUrl || null
    };
    this.categories.set(id, category);
    return category;
  }

  async getProducts(): Promise<Product[]> {
    await this.ensureInitialized();
    return Array.from(this.products.values());
  }

  async getFeaturedProducts(): Promise<Product[]> {
    await this.ensureInitialized();
    return Array.from(this.products.values()).filter(p => p.isFeatured);
  }

  async getProductsByCategory(categoryId: string): Promise<Product[]> {
    await this.ensureInitialized();
    return Array.from(this.products.values()).filter(p => p.categoryId === categoryId);
  }

  async getProductBySlug(slug: string): Promise<ProductWithCategory | undefined> {
    await this.ensureInitialized();
    const product = Array.from(this.products.values()).find(p => p.slug === slug);
    if (!product) return undefined;
    
    const category = product.categoryId ? this.categories.get(product.categoryId) : null;
    return { ...product, category: category || null };
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { 
      ...insertProduct, 
      id,
      description: insertProduct.description || null,
      originalPrice: insertProduct.originalPrice || null,
      categoryId: insertProduct.categoryId || null,
      rating: insertProduct.rating || "0",
      reviewCount: insertProduct.reviewCount || 0,
      inStock: insertProduct.inStock ?? true,
      isFeatured: insertProduct.isFeatured || false,
      isNew: insertProduct.isNew || false,
      isBestseller: insertProduct.isBestseller || false,
      tags: insertProduct.tags || null
    };
    this.products.set(id, product);
    return product;
  }

  async getCartItems(sessionId: string): Promise<CartItemWithProduct[]> {
    await this.ensureInitialized();
    const items = Array.from(this.cartItems.values()).filter(item => item.sessionId === sessionId);
    return items.map(item => {
      const product = this.products.get(item.productId);
      return { ...item, product: product! };
    }).filter(item => item.product);
  }

  async addToCart(insertCartItem: InsertCartItem): Promise<CartItem> {
    // Check if item already exists in cart
    const existingItem = Array.from(this.cartItems.values()).find(
      item => item.productId === insertCartItem.productId && item.sessionId === insertCartItem.sessionId
    );

    if (existingItem) {
      // Update quantity if item exists
      existingItem.quantity += (insertCartItem.quantity || 1);
      this.cartItems.set(existingItem.id, existingItem);
      return existingItem;
    }

    const id = randomUUID();
    const cartItem: CartItem = { 
      ...insertCartItem, 
      id,
      quantity: insertCartItem.quantity || 1,
      createdAt: new Date()
    };
    this.cartItems.set(id, cartItem);
    return cartItem;
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem | undefined> {
    const item = this.cartItems.get(id);
    if (!item) return undefined;
    
    item.quantity = quantity;
    this.cartItems.set(id, item);
    return item;
  }

  async removeFromCart(id: string): Promise<boolean> {
    return this.cartItems.delete(id);
  }

  async clearCart(sessionId: string): Promise<boolean> {
    const items = Array.from(this.cartItems.values()).filter(item => item.sessionId === sessionId);
    items.forEach(item => this.cartItems.delete(item.id));
    return true;
  }

  async getTestimonials(): Promise<Testimonial[]> {
    await this.ensureInitialized();
    return Array.from(this.testimonials.values());
  }

  async createTestimonial(insertTestimonial: InsertTestimonial): Promise<Testimonial> {
    const id = randomUUID();
    const testimonial: Testimonial = { 
      ...insertTestimonial, 
      id,
      rating: insertTestimonial.rating || 5
    };
    this.testimonials.set(id, testimonial);
    return testimonial;
  }

  // Refresh data from Shopify
  async refreshFromShopify(productName?: string): Promise<{ refreshed: number, found?: any }> {
    try {
      const connected = await shopifyService.testConnection();
      if (!connected) {
        throw new Error("Not connected to Shopify");
      }

      if (productName) {
        // Refresh specific product
        const allProducts = await shopifyService.getProductsWithCollections();
        const foundProduct = allProducts.find(p => 
          p.name?.toLowerCase().includes(productName.toLowerCase()) || 
          p.slug?.toLowerCase().includes(productName.toLowerCase())
        );
        
        if (foundProduct) {
          // Update the product in memory
          this.products.set(foundProduct.id, foundProduct);
          console.log(`🔄 Refreshed product: ${foundProduct.name} with image: ${foundProduct.imageUrl}`);
          return { refreshed: 1, found: foundProduct };
        } else {
          throw new Error(`Product containing "${productName}" not found in Shopify`);
        }
      } else {
        // Refresh all products
        const allProducts = await shopifyService.getProductsWithCollections();
        const products = allProducts.filter(product => {
          const productName = product.name?.toLowerCase() || '';
          if (productName.includes('charizard')) {
            console.log(`🚫 Filtered out Charizard product: ${product.name}`);
            return false;
          }
          return true;
        });
        
        // Clear and reload all products
        this.products.clear();
        products.forEach(prod => this.products.set(prod.id, prod));
        
        console.log(`🔄 Refreshed ${products.length} products from Shopify`);
        return { refreshed: products.length };
      }
    } catch (error) {
      console.error('Failed to refresh from Shopify:', error);
      throw error;
    }
  }
}

export const storage = new ShopifyStorage();