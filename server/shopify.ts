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
  private storefrontToken: string;

  constructor() {
    this.shopDomain = process.env.SHOPIFY_SHOP_DOMAIN || '';
    this.accessToken = process.env.SHOPIFY_ACCESS_TOKEN || '';
    this.storefrontToken = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN || '';
    
    if (!this.shopDomain || !this.accessToken) {
      console.warn('Shopify credentials not found. Using sample data.');
      return;
    }
    
    if (this.storefrontToken) {
      console.log('✅ Storefront API token loaded - advanced checkout available');
    } else {
      console.warn('⚠️  No Storefront token - will use basic redirect checkout');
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
    
    // Extract all image URLs for QuickView
    const allImages = shopifyProduct.images?.map(img => img.src).filter(Boolean) || [];

    return {
      id: shopifyProduct.id.toString(),
      name: shopifyProduct.title,
      slug: shopifyProduct.handle,
      description: shopifyProduct.body_html?.replace(/<[^>]*>/g, '') || '', // Strip HTML
      price: variant?.price || '0.00',
      originalPrice: variant?.compare_at_price || null,
      imageUrl: mainImage?.src || '',
      images: allImages, // All images for gallery view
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
        const productTags = product.tags?.toLowerCase() || '';
        
        for (const collection of collections) {
          const collectionName = collection.title.toLowerCase();
          const collectionHandle = collection.handle?.toLowerCase() || '';
          
          // Enhanced matching logic - check multiple fields
          if (
            // Match Loungefly Collection
            (collectionName.includes('loungefly') && (productTitle.includes('loungefly') || productTitle.includes('backpack') || productTitle.includes('mini-backpack'))) ||
            // Match Trading Cards Collection  
            (collectionName.includes('trading cards') && (productTitle.includes('card') || productTitle.includes('pokemon') || productType.includes('card'))) ||
            // Match Accessories
            ((collectionName.includes('accessories') || collectionHandle.includes('accessories')) && 
              (productTitle.includes('backpack') || productTitle.includes('accessory') || productType.includes('accessories') || productTitle.includes('plush'))) ||
            // Match Plush/Toys
            ((collectionName.includes('plush') || collectionName.includes('toy')) && 
              (productTitle.includes('plush') || productTitle.includes('toy') || productType.includes('toy'))) ||
            // Match Stationery
            (collectionName.includes('stationery') && (productTitle.includes('stationery') || productType.includes('stationery'))) ||
            // Match Mystery/Goodie
            ((collectionName.includes('mystery') || collectionName.includes('goodie')) && 
              (productTitle.includes('mystery') || productTitle.includes('goodie') || productTitle.includes('box'))) ||
            // Generic collection name match
            (productType && collectionName.includes(productType)) ||
            (productTags && collectionName.split(' ').some(word => productTags.includes(word.toLowerCase())))
          ) {
            matchedCollectionId = collection.id.toString();
            console.log(`✅ Matched "${product.title}" to collection "${collection.title}"`);
            break;
          }
        }
        
        if (!matchedCollectionId && collections.length > 0) {
          // If no match found, assign to first collection as fallback
          matchedCollectionId = collections[0].id.toString();
          console.log(`ℹ️ No match for "${product.title}", assigning to "${collections[0].title}"`);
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

  // Create Shopify checkout session using Storefront API
  async createCheckout(cartItems: any[]): Promise<string | null> {
    try {
      if (!cartItems || cartItems.length === 0) {
        console.warn('No cart items provided');
        return null;
      }

      // Check if we have Storefront API token for advanced checkout
      if (!this.storefrontToken) {
        console.warn('No Storefront token - using fallback redirect');
        return this.createFallbackCheckout(cartItems);
      }

      console.log('Creating checkout with Storefront API for', cartItems.length, 'items');

      // First, let's get the actual variant IDs from the products
      try {
        const lineItems = [];
        for (const item of cartItems) {
          try {
            // Get product details including variants
            const productResponse = await this.makeRequest(`products/${item.product.id}.json`);
            const product = productResponse?.product;
            
            if (product && product.variants && product.variants.length > 0) {
              const variant = product.variants[0]; // Use first variant
              const cartLine = `${variant.id}:${item.quantity}`;
              lineItems.push(cartLine);
              console.log(`✅ Added variant ${variant.id} for ${product.title} x${item.quantity}`);
            } else {
              console.warn(`No variants found for product ${item.product.id}, using product ID`);
              lineItems.push(`${item.product.id}:${item.quantity}`);
            }
          } catch (error) {
            console.error(`Error fetching product ${item.product.id}:`, error);
            // Fallback to product ID
            lineItems.push(`${item.product.id}:${item.quantity}`);
          }
        }

        if (lineItems.length === 0) {
          console.warn('No valid line items, using fallback');
          return this.createFallbackCheckout(cartItems);
        }

        // Create cart URL with proper variant IDs
        const shopDomain = this.shopDomain || 'thedendrop.com';
        const cartUrl = `https://${shopDomain}/cart/${lineItems.join(',')}`;
        
        console.log('✅ Created cart URL with variant IDs:', cartUrl);
        return cartUrl;
      } catch (error) {
        console.error('Error creating cart URL:', error);
        return this.createFallbackCheckout(cartItems);
      }

      // Use the Cart API instead of the deprecated Checkout API
      const cartCreateMutation = `
        mutation cartCreate($input: CartInput!) {
          cartCreate(input: $input) {
            cart {
              id
              checkoutUrl
              lines(first: 10) {
                edges {
                  node {
                    id
                    quantity
                    merchandise {
                      ... on ProductVariant {
                        id
                        title
                      }
                    }
                  }
                }
              }
            }
            userErrors {
              field
              message
            }
          }
        }
      `;

      const variables = {
        input: {
          lines: lineItems.map(item => ({
            merchandiseId: item.variantId,
            quantity: item.quantity
          }))
        }
      };

      // Make GraphQL request to Storefront API
      const storefrontUrl = `https://${this.shopDomain}/api/2024-01/graphql.json`;
      const response = await fetch(storefrontUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Storefront-Access-Token': this.storefrontToken,
        },
        body: JSON.stringify({
          query: cartCreateMutation,
          variables: variables
        })
      });

      const result = await response.json();
      
      if (result.data?.cartCreate?.cart?.checkoutUrl) {
        const checkoutUrl = result.data.cartCreate.cart.checkoutUrl;
        console.log('✅ Successfully created Storefront cart checkout:', checkoutUrl);
        return checkoutUrl;
      } else {
        console.error('Storefront cart creation failed:', result);
        if (result.data?.cartCreate?.userErrors?.length > 0) {
          console.error('Cart errors:', result.data.cartCreate.userErrors);
        }
        // Fallback to redirect approach
        return this.createFallbackCheckout(cartItems);
      }
    } catch (error) {
      console.error('Error creating Storefront checkout:', error);
      // Fallback to redirect approach
      return this.createFallbackCheckout(cartItems);
    }
  }

  // Fallback checkout method (redirect to product)
  private createFallbackCheckout(cartItems: any[]): string {
    const firstProduct = cartItems[0];
    const shopDomain = this.shopDomain || 'thedendrop.com';
    const productUrl = `https://${shopDomain}/products/${firstProduct.product.slug}`;
    console.log('Using fallback checkout redirect:', productUrl);
    return productUrl;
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