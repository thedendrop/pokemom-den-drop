import { shopifyApi, ApiVersion } from '@shopify/shopify-api';
import '@shopify/shopify-api/adapters/node';

interface ShopifyProduct {
  id: string;
  title: string;
  handle: string;
  body_html: string;
  vendor: string;
  product_type: string;
  tags: string;
  variants: Array<{
    id: string;
    price: string;
    compare_at_price?: string;
    inventory_quantity: number;
  }>;
  images: Array<{
    src: string;
    alt?: string;
  }>;
  created_at: string;
}

interface ShopifyCollection {
  id: string;
  title: string;
  handle: string;
  body_html?: string;
  image?: {
    src: string;
    alt?: string;
  };
}

export class ShopifyService {
  private shopify: any;
  private shopDomain: string;
  private accessToken: string;

  constructor() {
    this.shopDomain = process.env.SHOPIFY_SHOP_DOMAIN || '';
    this.accessToken = process.env.SHOPIFY_ACCESS_TOKEN || '';
    
    if (!this.shopDomain || !this.accessToken) {
      console.warn('Shopify credentials not found. Using sample data.');
      return;
    }

    // Only initialize if we have API keys (for custom apps)
    // For private apps, we'll use direct REST API calls
    if (process.env.SHOPIFY_API_KEY && process.env.SHOPIFY_API_SECRET) {
      this.shopify = shopifyApi({
        apiKey: process.env.SHOPIFY_API_KEY,
        apiSecretKey: process.env.SHOPIFY_API_SECRET,
        scopes: ['read_products', 'read_product_listings'],
        hostName: process.env.SHOPIFY_APP_URL || 'localhost:5000',
        hostScheme: 'https',
        apiVersion: ApiVersion.July23,
        isEmbeddedApp: false,
      });
    }
  }

  private async makeRequest(endpoint: string, retries = 3, method = 'GET', body?: any): Promise<any> {
    if (!this.shopDomain || !this.accessToken) {
      throw new Error('Shopify credentials not configured');
    }

    const url = `https://${this.shopDomain}/admin/api/2023-07/${endpoint}`;
    
    for (let i = 0; i < retries; i++) {
      try {
        const requestOptions: RequestInit = {
          method,
          headers: {
            'X-Shopify-Access-Token': this.accessToken,
            'Content-Type': 'application/json',
          },
        };

        if (body) {
          requestOptions.body = JSON.stringify(body);
        }

        const response = await fetch(url, requestOptions);

        if (response.status === 429) {
          // Rate limited, wait and retry
          const delay = Math.pow(2, i) * 1000; // Exponential backoff
          console.log(`Rate limited, waiting ${delay}ms before retry ${i + 1}`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }

        if (!response.ok) {
          throw new Error(`Shopify API error: ${response.status} ${response.statusText}`);
        }

        return await response.json();
      } catch (error) {
        if (i === retries - 1) throw error;
        // Wait before retry
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  }

  async getProducts(): Promise<ShopifyProduct[]> {
    try {
      const response = await this.makeRequest('products.json?limit=250');
      return response.products || [];
    } catch (error) {
      console.error('Error fetching products from Shopify:', error);
      return [];
    }
  }

  async getProductsInCollection(collectionId: string): Promise<string[]> {
    try {
      const response = await this.makeRequest(`collections/${collectionId}/products.json?limit=250&fields=id`);
      return (response.products || []).map((p: any) => p.id.toString());
    } catch (error) {
      console.error(`Error fetching products for collection ${collectionId}:`, error);
      return [];
    }
  }

  async getCollections(): Promise<ShopifyCollection[]> {
    try {
      const response = await this.makeRequest('custom_collections.json');
      return response.custom_collections || [];
    } catch (error) {
      console.error('Error fetching collections from Shopify:', error);
      return [];
    }
  }

  // Convert Shopify product to our internal format
  convertProduct(shopifyProduct: ShopifyProduct, categoryId: string | null = null): any {
    const variant = shopifyProduct.variants[0]; // Use first variant
    const mainImage = shopifyProduct.images[0];

    return {
      id: shopifyProduct.id.toString(),
      name: shopifyProduct.title,
      slug: shopifyProduct.handle,
      description: shopifyProduct.body_html?.replace(/<[^>]*>/g, '') || '', // Strip HTML
      price: variant?.price || '0.00',
      originalPrice: variant?.compare_at_price || null,
      imageUrl: mainImage?.src || '',
      categoryId: categoryId,
      inStock: (variant?.inventory_quantity || 0) > 0,
      rating: "5.0", // Default rating since Shopify doesn't have reviews by default
      reviewCount: 0,
      isFeatured: false,
      isNew: new Date(shopifyProduct.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // New if created in last 30 days
      isBestseller: false,
      tags: shopifyProduct.tags ? shopifyProduct.tags.split(', ') : []
    };
  }

  // Convert Shopify collection to our internal format
  convertCollection(shopifyCollection: ShopifyCollection): any {
    return {
      id: shopifyCollection.id.toString(),
      name: shopifyCollection.title,
      slug: shopifyCollection.handle,
      description: shopifyCollection.body_html?.replace(/<[^>]*>/g, '') || '',
      imageUrl: shopifyCollection.image?.src || ''
    };
  }

  // Simplified approach: get products and associate with collections based on product_type
  async getProductsWithCollections(): Promise<any[]> {
    try {
      const [products, collections] = await Promise.all([
        this.getProducts(),
        this.getCollections()
      ]);

      console.log(`Processing ${products.length} products with ${collections.length} collections`);

      const productsWithCategories: any[] = [];

      // Associate products with collections based on product_type or title matching
      products.forEach(product => {
        let matchedCollectionId = null;
        
        // Try to match by product type or title keywords
        const productType = product.product_type?.toLowerCase() || '';
        const productTitle = product.title?.toLowerCase() || '';
        
        for (const collection of collections) {
          const collectionName = collection.title.toLowerCase();
          
          // Match by keywords
          if (
            (collectionName.includes('mystery') && (productTitle.includes('mystery') || productType.includes('mystery'))) ||
            (collectionName.includes('accessories') && (productTitle.includes('accessories') || productType.includes('accessories'))) ||
            (collectionName.includes('toys') && (productTitle.includes('toy') || productType.includes('toy'))) ||
            (collectionName.includes('plush') && (productTitle.includes('plush') || productType.includes('plush'))) ||
            (collectionName.includes('stationery') && (productTitle.includes('stationery') || productType.includes('stationery'))) ||
            (collectionName.includes('goodie') && (productTitle.includes('goodie') || productType.includes('goodie'))) ||
            (collectionName.includes('birthday') && (productTitle.includes('birthday') || productType.includes('birthday')))
          ) {
            matchedCollectionId = collection.id.toString();
            break;
          }
        }
        
        const convertedProduct = this.convertProduct(product, matchedCollectionId);
        productsWithCategories.push(convertedProduct);
      });

      return productsWithCategories;
    } catch (error) {
      console.error('Error getting products with collections:', error);
      return [];
    }
  }

  // Create Shopify checkout session
  async createCheckout(cartItems: any[]): Promise<string | null> {
    try {
      if (!this.shopDomain || !this.accessToken) {
        console.warn('Shopify not configured, cannot create checkout');
        return null;
      }

      // Convert cart items to Shopify line items format
      const lineItems = cartItems.map(item => ({
        variant_id: item.product.shopifyVariantId || item.product.id,
        quantity: item.quantity
      }));

      // Create checkout via Shopify Storefront API
      const checkoutData = {
        checkout: {
          line_items: lineItems,
          email: null, // Customer will provide during checkout
          shipping_address: {}, // Customer will provide during checkout
          billing_address: {} // Customer will provide during checkout
        }
      };

      const response = await this.makeRequest('checkouts.json', 3, 'POST', checkoutData);
      
      if (response && response.checkout && response.checkout.web_url) {
        return response.checkout.web_url;
      } else {
        console.error('Invalid checkout response:', response);
        return null;
      }
    } catch (error) {
      console.error('Error creating Shopify checkout:', error);
      return null;
    }
  }

  // Test connection to Shopify
  async testConnection(): Promise<boolean> {
    try {
      await this.makeRequest('shop.json');
      return true;
    } catch (error) {
      console.error('Shopify connection test failed:', error);
      return false;
    }
  }
}

export const shopifyService = new ShopifyService();