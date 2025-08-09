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
      name: "Poké-Inspired School Day Mystery Kit – Includes Snap Bracelet + Foil Holo or Ultra-Rare EX-style card!",
      slug: "pokemon-school-day-mystery-kit",
      description: "Start the school year with a bang! Includes Pokémon Journey Notebook, snap bracelet (Bulbasaur design), holographic mystery pack with foil holo or ultra-rare EX-style card, and school essentials.",
      price: "19.99",
      originalPrice: "24.99",
      imageUrl: "/api/images/527730006_122109496412956171_3471921499412551784_n_1754712211858.jpg",  // Actual product photo with notebook, snap bracelet, and holo pack
      categoryId: insertedCategories[1].id,
      featured: true,
      tags: ["mystery-box", "bracelet", "holo-card", "notebook", "school-supplies"]
    },
    {
      name: "Pokémon-Themed Mini Mystery Bag",
      slug: "pokemon-themed-mini-mystery-bag",
      description: "Looking for a small but mighty surprise for your Pokémon-loving kiddo? The Mini Mystery Box delivers just the essentials — themed school supplies with a surprise twist, perfectly packed for a smile. Each box includes: 1 Pokémon-themed pencil, 2 Pokémon-themed pens, 1 Pokémon mystery eraser, 3 Pokémon stickers, 1 Pokémon TCG card Holo (English or Japanese), and 1 thank-you card. Perfect for ages 5-10!",
      price: "9.99",
      originalPrice: "12.99",
      imageUrl: "/api/images/rn-image_picker_lib_temp_a787b742-64eb-49d6-b5de-f651bd1274dd_1754712498052.png",
      categoryId: insertedCategories[1].id,
      isBestseller: true,
      tags: ["mystery-box", "mini", "affordable", "school-supplies", "tcg-card"],
      images: [
        "/api/images/rn-image_picker_lib_temp_a787b742-64eb-49d6-b5de-f651bd1274dd_1754712498052.png",
        "/api/images/rn-image_picker_lib_temp_b74f25d7-bbb9-41f0-8be5-0885a3895019_1754712498053.png"
      ]
    },
    // Birthday Goodie Bags
    {
      name: "Pokémon-Themed Birthday Goodie Bags – Pre-Filled & Party-Ready!",
      slug: "pokemon-birthday-goodie-bags",
      description: "Complete party favor bags filled with Pokémon goodies. Pack of 10 bags ready for your celebration!",
      price: "7.99",
      originalPrice: "12.99",
      imageUrl: "/api/images/rn-image_picker_lib_temp_c38e0808-e1f3-483b-81b6-38331b7acc38_1754712355610.png",  // Photos Coming Soon placeholder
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
      imageUrl: "/api/images/08b556bad64c4099af1c59d3b0b3dbd2lg_1754712075060.webp",  // Main Bulbasaur image
      images: [
        "/api/images/08b556bad64c4099af1c59d3b0b3dbd2lg_1754712075060.webp",
        "/api/images/5ef4350be29f41b9927e61b1be143a19sm_1754712075058.jpg",
        "/api/images/be4598d7098f4d65afd66914d16a289fsm_1754712075059.webp",
        "/api/images/7beb61147f01478bb5515e9c94b67b77sm_1754712075059.webp"
      ],
      categoryId: insertedCategories[4].id,
      featured: true,
      tags: ["loungefly", "pokemon", "backpack", "bulbasaur"]
    },
    {
      name: "Sanrio My Melody & Kuromi Cake Mini Backpack",
      slug: "sanrio-my-melody-kuromi-cake-mini-backpack",
      description: "Adorable Loungefly mini backpack featuring My Melody and Kuromi in a sweet cake design. Pink, black and white with heart details!",
      price: "75.00",
      originalPrice: "85.00",
      imageUrl: "/api/images/Sanrio%20My%20Melody%20%26%20Kuromi%20Cake%20Mini%20Backpack%2C%20%2C%20hi-res_1754711984732.jpg",
      images: [
        "/api/images/Sanrio%20My%20Melody%20%26%20Kuromi%20Cake%20Mini%20Backpack%2C%20%2C%20hi-res_1754711984732.jpg",
        "/api/images/Sanrio%20My%20Melody%20%26%20Kuromi%20Cake%20Mini%20Backpack%2C%20%2C%20hi-res_1754711984733.png",
        "/api/images/Sanrio%20My%20Melody%20%26%20Kuromi%20Cake%20Mini%20Backpack%2C%20%2C%20hi-res%20(1)_1754711984730.png",
        "/api/images/Sanrio%20My%20Melody%20%26%20Kuromi%20Cake%20Mini%20Backpack%2C%20%2C%20hi-res%20(2)_1754711984728.png",
        "/api/images/Sanrio%20My%20Melody%20%26%20Kuromi%20Cake%20Mini%20Backpack%2C%20%2C%20hi-res%20(3)_1754711984726.png",
        "/api/images/Sanrio%20My%20Melody%20%26%20Kuromi%20Cake%20Mini%20Backpack%2C%20%2C%20hi-res%20(4)_1754711984724.png"
      ],
      categoryId: insertedCategories[4].id,
      tags: ["loungefly", "sanrio", "backpack", "my-melody", "kuromi"]
    },
    {
      name: "Demon Slayer Nezuko Kamado Cosplay Mini Backpack",
      slug: "demon-slayer-nezuko-kamado-cosplay-mini-backpack",
      description: "Premium Loungefly backpack featuring Nezuko Kamado design. Pink geometric pattern with bamboo and character details!",
      price: "70.00",
      imageUrl: "/api/images/Demon%20Slayer%20Nezuko%20Kamado%20Cosplay%20Mini%20Backpack%2C%20%2C%20hi-res_1754711984737.jpg",
      images: [
        "/api/images/Demon%20Slayer%20Nezuko%20Kamado%20Cosplay%20Mini%20Backpack%2C%20%2C%20hi-res_1754711984737.jpg",
        "/api/images/Demon%20Slayer%20Nezuko%20Kamado%20Cosplay%20Mini%20Backpack%2C%20%2C%20hi-res_1754711984737.png",
        "/api/images/Demon%20Slayer%20Nezuko%20Kamado%20Cosplay%20Mini%20Backpack%2C%20%2C%20hi-res%20(1)_1754711984736.jpg",
        "/api/images/Demon%20Slayer%20Nezuko%20Kamado%20Cosplay%20Mini%20Backpack%2C%20%2C%20hi-res%20(1)_1754711984736.png",
        "/api/images/Demon%20Slayer%20Nezuko%20Kamado%20Cosplay%20Mini%20Backpack%2C%20%2C%20hi-res%20(2)_1754711984735.png",
        "/api/images/Demon%20Slayer%20Nezuko%20Kamado%20Cosplay%20Mini%20Backpack%2C%20%2C%20hi-res%20(3)_1754711984734.png"
      ],
      categoryId: insertedCategories[4].id,
      isNew: true,
      tags: ["loungefly", "demon-slayer", "backpack", "nezuko", "anime"]
    },
    {
      name: "Demon Slayer Tanjiro Kamado Cosplay Mini Backpack",
      slug: "demon-slayer-tanjiro-kamado-cosplay-mini-backpack",
      description: "Premium Loungefly backpack featuring Tanjiro Kamado design. Green checkered pattern with character outfit details!",
      price: "70.00",
      imageUrl: "/api/images/Demon%20Slayer%20Tanjiro%20Kamado%20Cosplay%20Mini%20Backpack%2C%20%2C%20hi-res_1754712075057.jpg",
      images: [
        "/api/images/Demon%20Slayer%20Tanjiro%20Kamado%20Cosplay%20Mini%20Backpack%2C%20%2C%20hi-res_1754712075057.jpg",
        "/api/images/Demon%20Slayer%20Tanjiro%20Kamado%20Cosplay%20Mini%20Backpack%2C%20%2C%20hi-res_1754712075058.png",
        "/api/images/Demon%20Slayer%20Tanjiro%20Kamado%20Cosplay%20Mini%20Backpack%2C%20%2C%20hi-res%20(1)_1754712075057.png",
        "/api/images/Demon%20Slayer%20Tanjiro%20Kamado%20Cosplay%20Mini%20Backpack%2C%20%2C%20hi-res%20(2)_1754712075056.png",
        "/api/images/Demon%20Slayer%20Tanjiro%20Kamado%20Cosplay%20Mini%20Backpack%2C%20%2C%20hi-res%20(3)_1754711984738.png"
      ],
      categoryId: insertedCategories[4].id,
      tags: ["loungefly", "demon-slayer", "backpack", "tanjiro", "anime"]
    },
    // Accessories
    {
      name: "10-Card Pokemon Lots",
      slug: "10-card-pokemon-lots",
      description: "Kickstart your collection with our Pokémon Cards Starter Kit! This set includes a 10-card lot, carefully chosen to introduce new collectors to the exciting world of Pokémon. Each kit comes in a custom-designed souvenir case, perfect for gifting and protecting these treasured cards. Includes: 10 Pokémon Cards featuring beloved characters, custom souvenir case for storage and display. Great for new collectors and makes a fantastic gift!",
      price: "14.99",
      imageUrl: "/api/images/20250806_193834%20(1).jpg",  // Mystery box image
      categoryId: insertedCategories[0].id,
      isBestseller: true,
      tags: ["cards", "pokémon", "collectible", "starter-kit", "souvenir-case"]
    },
    {
      name: "Gift Wrapped Special",
      slug: "gift-wrapped-special",
      description: "Beautifully wrapped mystery gift perfect for any occasion. Contents vary!",
      price: "19.99",
      imageUrl: "/api/images/20250806_193834%20(1).jpg",  // Mystery box image
      categoryId: insertedCategories[0].id,
      tags: ["gift", "wrapped", "surprise"]
    },
    // Stationery & School Supplies
    {
      name: "My Super Awesome Pokémon Journey Notebook",
      slug: "pokemon-journey-notebook",
      description: "A Year of Fun, Creativity & Trainer Magic! This adventure-packed notebook is bursting with fun for kids who dream in Pokémon. With 365 days of creative prompts, games, and hands-on activities, it's the perfect screen-free sidekick for your little collector. Includes doodles, daily goals, build-your-own Pokémon projects, crafts, writing prompts, coloring pages, and journal-style reflections!",
      price: "24.99",
      originalPrice: "29.99",
      imageUrl: "/api/images/6da0082b6568ef3e91f398403cdf5576ff0c104b740c9485a9e1734a45b94bcd_1754712423606.jpg",
      categoryId: insertedCategories[3].id,
      featured: true,
      isNew: true,
      tags: ["notebook", "activity-book", "365-days", "journal", "creative"],
      images: [
        "/api/images/6da0082b6568ef3e91f398403cdf5576ff0c104b740c9485a9e1734a45b94bcd_1754712423606.jpg",
        "/api/images/6c64b9968bd2401c27df3aad91d50ed8c0bd75ca5142181a4156e7721c0df258_1754712423604.jpg",
        "/api/images/13522da4de97cae06c99d9e3ccf6623252bf11a41c744827a5394c91ebc2ee88_1754712423599.jpg",
        "/api/images/3defe0e56209dd30feb9937880fb0a2ee39b6af68bfc8f7b13886a1ceba8fdef_1754712423601.jpg",
        "/api/images/3e8510d61e8afa91cdd506cd3c0394fe99217d03e0ba2f19c759fa22493dad65_1754712423602.jpg"
      ]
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