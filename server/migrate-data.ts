import { db } from "./db";
import * as schema from "@shared/schema";
import { shopifyService } from "./shopify";
import { databaseStorage } from "./database-storage";

async function migrateFromShopify() {
  console.log("🚀 Starting data migration from Shopify to database...");
  
  try {
    // 1. Clear existing data (optional - comment out if you want to preserve existing data)
    console.log("📦 Clearing existing data...");
    await db.delete(schema.orderItems);
    await db.delete(schema.orders);
    await db.delete(schema.cartItems);
    await db.delete(schema.reviews);
    await db.delete(schema.wishlistItems);
    await db.delete(schema.products);
    await db.delete(schema.categories);
    await db.delete(schema.testimonials);
    
    // 2. Migrate categories (collections)
    console.log("📁 Migrating categories...");
    const collections = await shopifyService.getCollections();
    const categoryMap = new Map<string, string>(); // Shopify ID -> New ID
    
    for (const collection of collections) {
      // Skip collections with missing required data
      if (!collection.name || !collection.slug) {
        console.log(`  ⚠️  Skipping collection with missing data:`, collection);
        continue;
      }
      
      const category = await databaseStorage.createCategory({
        name: collection.name,
        slug: collection.slug,
        description: collection.description || null,
        imageUrl: collection.imageUrl || null,
        isActive: true,
        displayOrder: 0,
      });
      categoryMap.set(collection.id, category.id);
      console.log(`  ✅ Migrated category: ${collection.name}`);
    }
    
    // Add default categories if no Shopify collections were migrated
    if (categoryMap.size === 0) {
      console.log("  📦 Adding default categories...");
      const defaultCategories = [
        {
          name: "Pokémom Mystery Boxes",
          slug: "mystery-boxes",
          description: "Make your child's day unforgettable with our surprise-filled mystery boxes",
          imageUrl: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        },
        {
          name: "Accessories & Toys",
          slug: "accessories-toys",
          description: "Collectible figures, plush toys, and fun accessories for every trainer",
          imageUrl: "https://pixabay.com/get/g3bafc8e61a265e01bde150e09215ea97ab29950e3b71deddd2f1881920f5e0971219d83bf18a729523e037ba15564b0b29863b5a631c2f490579695ccdeb5f8e_1280.jpg",
        },
        {
          name: "Birthday Goodie Bags",
          slug: "birthday-bags",
          description: "Pre-filled Pokémom-themed goodie bags to make birthdays extra magical",
          imageUrl: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        },
        {
          name: "Den Drop Collection",
          slug: "den-drop",
          description: "Emotional wellness toolkit featuring Viridia™ and Lemora™ collectibles",
          imageUrl: null,
        },
      ];
      
      for (const cat of defaultCategories) {
        const category = await databaseStorage.createCategory({
          ...cat,
          isActive: true,
          displayOrder: 0,
        });
        categoryMap.set(cat.slug, category.id);
        console.log(`  ✅ Added default category: ${cat.name}`);
      }
    }
    
    // 3. Migrate products
    console.log("📦 Migrating products...");
    const products = await shopifyService.getProducts();
    let productCount = 0;
    
    for (const product of products) {
      // Skip products with missing required fields
      if (!product.name || !product.slug || !product.price || !product.imageUrl) {
        console.log(`  ⚠️  Skipping product with missing required data:`, {
          name: product.name || 'missing',
          slug: product.slug || 'missing',
          price: product.price || 'missing'
        });
        continue;
      }
      
      // Map Shopify category ID to new database category ID
      const categoryId = product.categoryId ? categoryMap.get(product.categoryId) : undefined;
      
      // Handle array fields properly
      const images = Array.isArray(product.images) ? product.images : 
                     product.images ? [product.images] : [];
      const tags = Array.isArray(product.tags) ? product.tags :
                   product.tags ? [product.tags] : [];
      
      try {
        await databaseStorage.createProduct({
          name: product.name,
          slug: product.slug,
          description: product.description || null,
          price: product.price,
          originalPrice: product.originalPrice || null,
          imageUrl: product.imageUrl,
          images: images.length > 0 ? images : null,
          categoryId: categoryId || null,
          stockQuantity: 100, // Default stock quantity
          inStock: product.inStock ?? true,
          rating: product.rating || "0",
          reviewCount: product.reviewCount || 0,
          isFeatured: product.isFeatured || false,
          isNew: product.isNew || false,
          isBestseller: product.isBestseller || false,
          tags: tags.length > 0 ? tags : null,
          isActive: true,
        });
        console.log(`  ✅ Migrated product: ${product.name}`);
        productCount++;
      } catch (error) {
        console.log(`  ❌ Failed to migrate product ${product.name}:`, error);
      }
    }
    
    // 4. Add default testimonials
    console.log("💬 Adding testimonials...");
    const testimonials = [
      {
        name: "Emily Johnson",
        title: "Perfect Birthday Surprise!",
        content: "My son absolutely loved his Pokémon mystery box! The quality of items exceeded our expectations, and the surprise element made his birthday extra special. Will definitely order again!",
        rating: 5,
      },
      {
        name: "Michael Chen",
        title: "Great Value for Money",
        content: "The variety of items in the mystery box was amazing. My daughter got cards, toys, and accessories - all authentic and high quality. The packaging was also beautiful!",
        rating: 5,
      },
      {
        name: "Sarah Martinez",
        title: "Kids Love It!",
        content: "Bought goodie bags for my son's birthday party. Every kid was thrilled! The bags were perfectly themed and saved me so much time. Highly recommend for busy parents!",
        rating: 5,
      },
      {
        name: "David Wilson",
        title: "Excellent Customer Service",
        content: "Not only are the products fantastic, but the customer service is outstanding. They helped me choose the perfect box for my nephew, and delivery was super fast!",
        rating: 5,
      },
      {
        name: "Lisa Thompson",
        title: "Monthly Tradition Now!",
        content: "We've made it a monthly tradition to order a mystery box. It's like Christmas morning every time! The anticipation and joy on my kids' faces are priceless.",
        rating: 5,
      },
    ];
    
    for (const testimonial of testimonials) {
      await databaseStorage.createTestimonial(testimonial);
      console.log(`  ✅ Added testimonial from: ${testimonial.name}`);
    }
    
    // 5. Create a demo admin user
    console.log("👤 Creating demo admin user...");
    await databaseStorage.createUser({
      email: "admin@thedendrop.com",
      password: "admin123", // Will be hashed automatically
      firstName: "Admin",
      lastName: "User",
      role: "admin",
      isActive: true,
      emailVerified: true,
    });
    console.log("  ✅ Admin user created (email: admin@thedendrop.com, password: admin123)");
    
    // 6. Add sample coupons
    console.log("🎫 Adding sample coupons...");
    await db.insert(schema.coupons).values([
      {
        code: "WELCOME10",
        description: "10% off your first order",
        type: "percentage",
        value: "10",
        minimumOrder: "20",
        isActive: true,
      },
      {
        code: "FREESHIP",
        description: "Free shipping on orders over $50",
        type: "fixed",
        value: "5",
        minimumOrder: "50",
        isActive: true,
      },
    ]);
    console.log("  ✅ Sample coupons added");
    
    console.log("\n✨ Migration completed successfully!");
    console.log("📊 Summary:");
    console.log(`  - ${categoryMap.size} categories migrated`);
    console.log(`  - ${productCount} products migrated`);
    console.log(`  - ${testimonials.length} testimonials added`);
    console.log(`  - 1 admin user created`);
    console.log(`  - 2 sample coupons added`);
    
  } catch (error) {
    console.error("❌ Migration failed:", error);
    throw error;
  }
}

// Run migration automatically
migrateFromShopify()
  .then(() => {
    console.log("✅ Migration script completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Migration script failed:", error);
    process.exit(1);
  });

export { migrateFromShopify };