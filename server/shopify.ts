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

  private async makeRequest(endpoint: string) {
    if (!this.shopDomain || !this.accessToken) {
      throw new Error('Shopify credentials not configured');
    }

    const url = `https://${this.shopDomain}/admin/api/2023-07/${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'X-Shopify-Access-Token': this.accessToken,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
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

  // Get products with their proper collection associations
  async getProductsWithCollections(): Promise<any[]> {
    try {
      const [products, collections] = await Promise.all([
        this.getProducts(),
        this.getCollections()
      ]);

      const productsWithCategories: any[] = [];

      // For each collection, get its products and associate them
      for (const collection of collections) {
        const productIds = await this.getProductsInCollection(collection.id);
        
        // Find products that belong to this collection
        const collectionProducts = products.filter(product => 
          productIds.includes(product.id.toString())
        );

        // Convert products with proper category association
        collectionProducts.forEach(product => {
          const convertedProduct = this.convertProduct(product, collection.id.toString());
          productsWithCategories.push(convertedProduct);
        });
      }

      // Also add products that aren't in any collection
      const assignedProductIds = new Set(productsWithCategories.map(p => p.id));
      const unassignedProducts = products.filter(product => 
        !assignedProductIds.has(product.id.toString())
      );

      unassignedProducts.forEach(product => {
        const convertedProduct = this.convertProduct(product, null);
        productsWithCategories.push(convertedProduct);
      });

      return productsWithCategories;
    } catch (error) {
      console.error('Error getting products with collections:', error);
      return [];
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