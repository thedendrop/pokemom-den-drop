import { databaseStorage } from "./database-storage";

async function addSampleProducts() {
  console.log("🎁 Adding sample products to database...");
  
  try {
    // Get categories
    const categories = await databaseStorage.getCategories();
    const mysteryBoxCategory = categories.find(c => c.slug === "mystery-boxes");
    const accessoriesCategory = categories.find(c => c.slug === "accessories-toys");
    const birthdayCategory = categories.find(c => c.slug === "birthday-bags");
    const denDropCategory = categories.find(c => c.slug === "den-drop");
    
    const products = [
      {
        name: "Premium Pokémon Mystery Box",
        slug: "premium-pokemon-mystery-box",
        description: "Our biggest mystery box packed with 10+ premium Pokémon items including cards, toys, and exclusive collectibles!",
        price: "49.99",
        originalPrice: "59.99",
        imageUrl: "https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800",
        categoryId: mysteryBoxCategory?.id,
        isFeatured: true,
        isNew: true,
        tags: ["pokemon", "mystery-box", "premium"],
      },
      {
        name: "Starter Trainer Mystery Box",
        slug: "starter-trainer-mystery-box",
        description: "Perfect for new trainers! Includes 5-7 items with cards, stickers, and a surprise toy.",
        price: "24.99",
        imageUrl: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800",
        categoryId: mysteryBoxCategory?.id,
        isBestseller: true,
        tags: ["pokemon", "mystery-box", "starter"],
      },
      {
        name: "Pikachu Plush Collection",
        slug: "pikachu-plush-collection",
        description: "Adorable 12-inch Pikachu plush toy, officially licensed and super soft!",
        price: "19.99",
        imageUrl: "https://images.unsplash.com/photo-1609372332255-611485350f25?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800",
        categoryId: accessoriesCategory?.id,
        isFeatured: true,
        tags: ["pokemon", "plush", "pikachu"],
      },
      {
        name: "Birthday Party Pack (10 Bags)",
        slug: "birthday-party-pack-10",
        description: "Pre-filled goodie bags for 10 party guests. Each bag contains cards, stickers, toys, and candy!",
        price: "79.99",
        originalPrice: "89.99",
        imageUrl: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800",
        categoryId: birthdayCategory?.id,
        isBestseller: true,
        tags: ["birthday", "party", "goodie-bags"],
      },
      {
        name: "Viridia™ Emotional Wellness Plush",
        slug: "viridia-emotional-wellness-plush",
        description: "Meet Viridia™, the nature-inspired Den Drop creature that helps children explore growth and renewal emotions.",
        price: "34.99",
        imageUrl: "https://images.unsplash.com/photo-1582845512747-e42001c95638?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800",
        categoryId: denDropCategory?.id,
        isNew: true,
        isFeatured: true,
        tags: ["den-drop", "emotional-wellness", "viridia"],
      },
      {
        name: "Lemora™ Calming Companion",
        slug: "lemora-calming-companion",
        description: "Lemora™ brings balance and tranquility. This Den Drop friend helps kids understand calm emotions.",
        price: "34.99",
        imageUrl: "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800",
        categoryId: denDropCategory?.id,
        isNew: true,
        tags: ["den-drop", "emotional-wellness", "lemora"],
      },
    ];
    
    for (const product of products) {
      await databaseStorage.createProduct({
        ...product,
        stockQuantity: 100,
        inStock: true,
        isActive: true,
      });
      console.log(`  ✅ Added product: ${product.name}`);
    }
    
    console.log("\n✨ Sample products added successfully!");
    
  } catch (error) {
    console.error("❌ Failed to add sample products:", error);
    throw error;
  }
}

// Run the script
addSampleProducts()
  .then(() => {
    console.log("✅ Script completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Script failed:", error);
    process.exit(1);
  });
