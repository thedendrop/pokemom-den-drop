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
}

export class MemStorage implements IStorage {
  private categories: Map<string, Category>;
  private products: Map<string, Product>;
  private cartItems: Map<string, CartItem>;
  private testimonials: Map<string, Testimonial>;

  constructor() {
    this.categories = new Map();
    this.products = new Map();
    this.cartItems = new Map();
    this.testimonials = new Map();
    this.seedData();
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
        imageUrl: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        categoryId: toysCat.id,
        inStock: true,
        rating: "4.8",
        reviewCount: 89,
        isFeatured: true,
        isNew: true,
        isBestseller: false,
        tags: ["plush", "soft", "bedtime"]
      },
      {
        id: randomUUID(),
        name: "Collectible Figure Set",
        slug: "collectible-figure-set",
        description: "Premium quality figures with moveable parts. Perfect for display or play!",
        price: "29.99",
        imageUrl: "https://pixabay.com/get/g3bafc8e61a265e01bde150e09215ea97ab29950e3b71deddd2f1881920f5e0971219d83bf18a729523e037ba15564b0b29863b5a631c2f490579695ccdeb5f8e_1280.jpg",
        categoryId: toysCat.id,
        inStock: true,
        rating: "4.7",
        reviewCount: 156,
        isBestseller: false,
        isNew: false,
        tags: ["figures", "collectible", "premium"]
      },
      {
        id: randomUUID(),
        name: "Birthday Party Goodie Bag Set",
        slug: "birthday-party-goodie-bag-set",
        description: "Pre-filled goodie bags perfect for birthday parties. Set of 8 bags with assorted treats!",
        price: "42.99",
        imageUrl: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        categoryId: birthdayCat.id,
        inStock: true,
        rating: "4.9",
        reviewCount: 203,
        isBestseller: false,
        isNew: false,
        tags: ["birthday", "party", "goodie-bags"]
      },
      {
        id: randomUUID(),
        name: "Ultimate Stationery Bundle",
        slug: "ultimate-stationery-bundle",
        description: "Everything needed for an amazing school year. Includes pens, pencils, notebooks, and stickers!",
        price: "18.99",
        originalPrice: "24.99",
        imageUrl: "https://pixabay.com/get/g3cca9d47c44199a386fe09119bb52c91b0636a23de6f1af4f6caabfe9464bf42677efcf64a28581468c1fedc49fd21314a4096bd852ac25dda393cc87656eeea_1280.jpg",
        categoryId: stationeryCat.id,
        inStock: true,
        rating: "4.7",
        reviewCount: 156,
        isFeatured: true,
        tags: ["stationery", "school", "bundle"]
      }
    ];

    products.forEach(prod => this.products.set(prod.id, prod));

    // Seed testimonials
    const testimonials = [
      {
        id: randomUUID(),
        name: "Jessica R.",
        title: "Mystery Box Magic",
        content: "We ordered a Pokémom Mystery Box for my son's birthday and he was over the moon! The mix of cards, stationery, and little surprises kept him grinning from ear to ear. You can really tell it's packed with care.",
        rating: 5
      },
      {
        id: randomUUID(),
        name: "Megan T.",
        title: "Back-to-School Fun",
        content: "The stationery set we got is absolutely adorable! My daughter couldn't wait to take her Pokémom pens and notebooks to school. The quality is great and the designs are so unique — not something you find in big box stores.",
        rating: 5
      },
      {
        id: randomUUID(),
        name: "Carlos M.",
        title: "Perfect Gift for Pokémon Fans",
        content: "Bought a Den Drop kit for my nephew and it was the hit of the party. Fast shipping, beautiful packaging, and the little extra touches made it feel really special.",
        rating: 5
      }
    ];

    testimonials.forEach(test => this.testimonials.set(test.id, test));
  }

  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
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
    return Array.from(this.products.values());
  }

  async getFeaturedProducts(): Promise<Product[]> {
    return Array.from(this.products.values()).filter(p => p.isFeatured);
  }

  async getProductsByCategory(categoryId: string): Promise<Product[]> {
    return Array.from(this.products.values()).filter(p => p.categoryId === categoryId);
  }

  async getProductBySlug(slug: string): Promise<ProductWithCategory | undefined> {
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
}

export const storage = new MemStorage();
