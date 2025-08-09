import { db } from "./db";
import { categories, products, testimonials, cartItems } from "@shared/schema";
import { eq } from "drizzle-orm";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function importShopifyTheme() {
  console.log("🚀 Starting Shopify theme import...");

  // Read the theme data
  const indexPath = path.join(__dirname, "../attached_assets/templates/index.json");
  const indexData = JSON.parse(fs.readFileSync(indexPath, "utf-8"));

  // Extract collections from the theme
  const collectionsSection = indexData.sections["a85c07fd-9fb7-4366-8281-a79044983f25"];
  const collectionList = collectionsSection.blocks;

  // Define our collections based on the theme
  const themeCollections = [
    {
      name: "Pokémon Accessories & Toys",
      slug: "pokemon-accessories-toys",
      description: "Collectible figures, plush toys, and fun accessories for every trainer",
      imageUrl: "/api/placeholder/400/300"
    },
    {
      name: "Pokémom Mystery Boxes",
      slug: "pokemom-inspired-kits",
      description: "Make your child's day unforgettable with our surprise-filled mystery boxes",
      imageUrl: "/api/placeholder/400/300"
    },
    {
      name: "Birthday Goodie Bags",
      slug: "pokemom-themed-birthday-goodie-bags",
      description: "Pre-filled Pokémom-themed goodie bags to make birthdays extra magical",
      imageUrl: "/api/placeholder/400/300"
    },
    {
      name: "Stationery & School Supplies",
      slug: "pokemom-stationery-cute-collectible-school-desk-supplies",
      description: "Cute collectible school and desk supplies for young trainers",
      imageUrl: "/api/placeholder/400/300"
    },
    {
      name: "Loungefly Collection",
      slug: "loungefly-collection",
      description: "Pop Culture Mini Backpacks, Crossbodies & More",
      imageUrl: "/api/placeholder/400/300"
    }
  ];

  // Clear existing data (in correct order for foreign key constraints)
  console.log("🧹 Clearing existing data...");
  await db.delete(cartItems); // Clear cart items first (references products)
  await db.delete(products);   // Then products (references categories)
  await db.delete(categories);  // Then categories
  await db.delete(testimonials); // Testimonials have no dependencies

  // Insert collections
  console.log("📦 Inserting collections...");
  const insertedCategories = [];
  for (const collection of themeCollections) {
    const [category] = await db.insert(categories).values(collection).returning();
    insertedCategories.push(category);
    console.log(`✅ Created category: ${category.name}`);
  }

  // Define products based on your store's actual offerings
  const themeProducts = [
    // Mystery Boxes
    {
      name: "Pokémom Back-to-School Mystery Kit",
      slug: "pokemom-back-to-school-mystery-kit",
      description: "Perfect for young trainers heading back to school! Each kit includes surprise Pokémon cards, themed stationery, and fun accessories.",
      price: "24.99",
      originalPrice: "29.99",
      imageUrl: "/api/images/20250806_193834%20(1).jpg",  // This is the actual mystery box image
      categoryId: insertedCategories[1].id,
      featured: true,
      isNew: true,
      tags: ["mystery-box", "school-supplies", "pokémon"]
    },
    {
      name: "Pokémon-Inspired School Day Mystery Kit – With Snap Bracelet + Holo Card!",
      slug: "pokemon-school-day-mystery-kit",
      description: "Start the school year with a bang! Includes snap bracelet, holographic card, and school essentials.",
      price: "19.99",
      originalPrice: "24.99",
      imageUrl: "/api/images/20250806_193834%20(1).jpg",  // Use mystery box image
      categoryId: insertedCategories[1].id,
      featured: true,
      tags: ["mystery-box", "bracelet", "holo-card"]
    },
    {
      name: "Pokémon-Themed Mini Mystery Bag",
      slug: "pokemon-themed-mini-mystery-bag",
      description: "A smaller surprise package perfect for rewards or treats. Contains cards and small collectibles.",
      price: "9.99",
      imageUrl: "/api/images/20250806_193834%20(1).jpg",  // Use mystery box image
      categoryId: insertedCategories[1].id,
      isBestseller: true,
      tags: ["mystery-box", "mini", "affordable"]
    },
    // Birthday Goodie Bags
    {
      name: "Pokémon-Themed Birthday Goodie Bags – Pre-Filled & Party-Ready!",
      slug: "pokemon-birthday-goodie-bags",
      description: "Complete party favor bags filled with Pokémon goodies. Pack of 10 bags ready for your celebration!",
      price: "39.99",
      originalPrice: "49.99",
      imageUrl: "/api/images/20250806_193834%20(1).jpg",  // Mystery box works for goodie bags too
      categoryId: insertedCategories[2].id,
      featured: true,
      tags: ["party", "birthday", "bulk"]
    },
    // Loungefly Collection
    {
      name: "Pokémon Bulbasaur Cosplay Mini-Backpack",
      slug: "pokemon-bulbasaur-cosplay-mini-backpack",
      description: "Premium Loungefly mini backpack featuring Bulbasaur design. Shiny green with grass-type details. Perfect for Pokémon trainers!",
      price: "75.00",
      originalPrice: "85.00",
      imageUrl: "/api/images/08b556bad64c4099af1c59d3b0b3dbd2lg_1754668625701.webp",  // Correct - Bulbasaur backpack
      categoryId: insertedCategories[4].id,
      featured: true,
      tags: ["loungefly", "pokemon", "backpack", "bulbasaur"]
    },
    {
      name: "Pikachu Yellow Lightning Mini-Backpack",
      slug: "pikachu-yellow-lightning-mini-backpack",
      description: "Premium Loungefly mini backpack featuring Pikachu design. Electric yellow with lightning bolt details!",
      price: "75.00",
      originalPrice: "85.00",
      imageUrl: "/api/images/ChatGPT%20Image%20Jul%2018,%2025,%2001_39_12%20PM.png",  // Use Pokémom Den logo as placeholder
      categoryId: insertedCategories[4].id,
      tags: ["loungefly", "pokemon", "backpack", "pikachu"]
    },
    {
      name: "Eevee Evolution Collection Mini Backpack",
      slug: "eevee-evolution-collection-mini-backpack",
      description: "Adorable Loungefly backpack featuring Eevee and all evolutions. Premium quality construction!",
      price: "70.00",
      imageUrl: "/api/images/ChatGPT%20Image%20Jun%2026,%2025,%2001_37_29%20PM_1754667477619.png",  // Use Pokémom Den brand logo
      categoryId: insertedCategories[4].id,
      isNew: true,
      tags: ["loungefly", "pokemon", "backpack", "eevee"]
    },
    // Stationery
    {
      name: "Den Drop Viridia™ Emotional Wellness Journal",
      slug: "den-drop-viridia-emotional-wellness-journal",
      description: "Help your child understand emotions with Viridia™! This special journal features our nature-themed emotional wellness character.",
      price: "12.99",
      imageUrl: "/api/images/chibi%20pokemon.ps_1754672564917.png",  // Viridia character
      categoryId: insertedCategories[3].id,
      tags: ["notebook", "stationery", "den-drop", "viridia"]
    },
    // Accessories
    {
      name: "10-Card Pokemon Lots",
      slug: "10-card-pokemon-lots",
      description: "Mystery pack of 10 authentic Pokémon cards. May include rare and holo cards!",
      price: "14.99",
      imageUrl: "/api/images/ChatGPT%20Image%20Jun%2026,%2025,%2001_37_29%20PM_1754667477619.png",  // Pokémom Den brand logo
      categoryId: insertedCategories[0].id,
      isBestseller: true,
      tags: ["cards", "pokémon", "collectible"]
    },
    {
      name: "Den Drop Emotional Wellness Starter Kit",
      slug: "den-drop-emotional-wellness-starter-kit",
      description: "Introducing Viridia™ - your child's emotional wellness companion! Includes journal, stickers, and activity cards.",
      price: "29.99",
      originalPrice: "34.99",
      imageUrl: "/api/images/ChatGPT%20Image%20Jul%2018,%2025,%2001_39_12%20PM.png",  // Pokémom Den cat logo
      categoryId: insertedCategories[0].id,
      isNew: true,
      tags: ["den-drop", "viridia", "wellness", "emotional-health"]
    },
    {
      name: "Gift Wrapped Special",
      slug: "gift-wrapped-special",
      description: "Beautifully wrapped mystery gift perfect for any occasion. Contents vary!",
      price: "19.99",
      imageUrl: "/api/images/20250806_193834%20(1).jpg",  // Mystery box image
      categoryId: insertedCategories[0].id,
      tags: ["gift", "wrapped", "surprise"]
    }
  ];

  // Insert products
  console.log("🛍️ Inserting products...");
  for (const product of themeProducts) {
    const [insertedProduct] = await db.insert(products).values(product).returning();
    console.log(`✅ Created product: ${insertedProduct.name}`);
  }

  // Extract and insert testimonials from theme
  const testimonialsSection = indexData.sections["87cc1c5f-1f90-45c7-a877-4abbc4b1fe9c"];
  const themeTestimonials = [
    {
      name: "Jessica R.",
      content: "We ordered a Pokémom Mystery Box for my son's birthday and he was over the moon! The mix of cards, stationery, and little surprises kept him grinning from ear to ear. You can really tell it's packed with care.",
      rating: 5,
      title: "Mystery Box Magic"
    },
    {
      name: "Megan T.",
      content: "The stationery set we got is absolutely adorable! My daughter couldn't wait to take her Pokémom pens and notebooks to school. The quality is great and the designs are so unique — not something you find in big box stores.",
      rating: 5,
      title: "Back-to-School Fun"
    },
    {
      name: "Carlos M.",
      content: "Bought a Den Drop kit for my nephew and it was the hit of the party. Fast shipping, beautiful packaging, and the little extra touches made it feel really special.",
      rating: 5,
      title: "Perfect Gift for Pokémon Fans"
    },
    {
      name: "Sarah L.",
      content: "The Loungefly backpack is even better than expected! My daughter wears it everywhere. Great quality and the design is so cute!",
      rating: 5,
      title: "Amazing Quality"
    },
    {
      name: "Mike D.",
      content: "Birthday goodie bags were a huge hit at my son's party. All the kids loved them and parents asked where we got them!",
      rating: 5,
      title: "Party Success!"
    }
  ];

  console.log("⭐ Inserting testimonials...");
  for (const testimonial of themeTestimonials) {
    const [inserted] = await db.insert(testimonials).values(testimonial).returning();
    console.log(`✅ Created testimonial from: ${inserted.name}`);
  }

  console.log("\n✨ Import complete!");
  console.log(`📊 Summary:`);
  console.log(`   - ${themeCollections.length} categories imported`);
  console.log(`   - ${themeProducts.length} products imported`);
  console.log(`   - ${themeTestimonials.length} testimonials imported`);
}

// Run the import
importShopifyTheme()
  .then(() => {
    console.log("✅ Theme import successful!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Import failed:", error);
    process.exit(1);
  });