import { db } from './db';
import * as schema from '@shared/schema';
import { eq, and, sql } from 'drizzle-orm';

export interface ChannelConfig {
  name: string;
  apiKey?: string;
  apiSecret?: string;
  sellerId?: string;
  storeId?: string;
  enabled: boolean;
}

export interface InventoryUpdate {
  sku: string;
  channel: string;
  quantityChange: number;
  reason: 'sale' | 'return' | 'adjustment' | 'restock';
  orderId?: string;
  notes?: string;
}

export interface StockLevel {
  productId: string;
  sku: string;
  totalStock: number;
  allocated: number;
  available: number;
  reserved: number;
  channels: {
    [channel: string]: {
      listed: number;
      sold: number;
      pending: number;
    };
  };
}

export class InventorySyncService {
  private channels: Map<string, ChannelConfig> = new Map();

  constructor() {
    this.initializeChannels();
  }

  private initializeChannels() {
    // Initialize supported sales channels
    this.channels.set('amazon', {
      name: 'Amazon',
      apiKey: process.env.AMAZON_ACCESS_KEY,
      apiSecret: process.env.AMAZON_SECRET_KEY,
      sellerId: process.env.AMAZON_SELLER_ID,
      enabled: !!process.env.AMAZON_ACCESS_KEY
    });

    this.channels.set('walmart', {
      name: 'Walmart',
      apiKey: process.env.WALMART_CLIENT_ID,
      apiSecret: process.env.WALMART_CLIENT_SECRET,
      enabled: !!process.env.WALMART_CLIENT_ID
    });

    this.channels.set('ebay', {
      name: 'eBay',
      apiKey: process.env.EBAY_APP_ID,
      apiSecret: process.env.EBAY_CERT_ID,
      enabled: !!process.env.EBAY_APP_ID
    });

    this.channels.set('website', {
      name: 'Your Website',
      enabled: true
    });
  }

  // Get current stock levels for all products
  async getStockLevels(): Promise<StockLevel[]> {
    const products = await db.select({
      id: schema.products.id,
      sku: schema.products.sku,
      stock: schema.products.stock,
      name: schema.products.name
    }).from(schema.products);

    const stockLevels: StockLevel[] = [];

    for (const product of products) {
      // Get inventory movements for this product
      const movements = await db.select()
        .from(schema.inventoryMovements)
        .where(eq(schema.inventoryMovements.productId, product.id))
        .orderBy(schema.inventoryMovements.createdAt);

      // Calculate stock by channel
      const channelStock: { [channel: string]: { listed: number; sold: number; pending: number; } } = {};
      
      for (const [channelName] of this.channels) {
        const channelMovements = movements.filter(m => m.channel === channelName);
        const sold = channelMovements
          .filter(m => m.reason === 'sale')
          .reduce((sum, m) => sum + Math.abs(m.quantityChange), 0);
        
        channelStock[channelName] = {
          listed: 0, // Will be updated from channel APIs
          sold,
          pending: 0
        };
      }

      stockLevels.push({
        productId: product.id,
        sku: product.sku || `SKU-${product.id}`,
        totalStock: product.stock,
        allocated: 0,
        available: product.stock,
        reserved: 0,
        channels: channelStock
      });
    }

    return stockLevels;
  }

  // Record inventory movement
  async recordInventoryMovement(update: InventoryUpdate): Promise<void> {
    const product = await db.select()
      .from(schema.products)
      .where(eq(schema.products.sku, update.sku))
      .limit(1);

    if (!product.length) {
      throw new Error(`Product with SKU ${update.sku} not found`);
    }

    const productId = product[0].id;

    // Record the movement
    await db.insert(schema.inventoryMovements).values({
      productId,
      channel: update.channel,
      quantityChange: update.quantityChange,
      reason: update.reason,
      orderId: update.orderId,
      notes: update.notes,
      createdAt: new Date()
    });

    // Update product stock
    const newStock = product[0].stock + update.quantityChange;
    await db.update(schema.products)
      .set({ 
        stock: Math.max(0, newStock),
        updatedAt: new Date()
      })
      .where(eq(schema.products.id, productId));

    // Check for low stock alerts
    await this.checkLowStockAlerts(productId, newStock);

    // Sync stock levels to other channels
    await this.syncStockToChannels(product[0], newStock);
  }

  // Sync stock levels to all enabled channels
  private async syncStockToChannels(product: any, newStock: number): Promise<void> {
    const promises = [];

    for (const [channelName, config] of this.channels) {
      if (config.enabled && channelName !== 'website') {
        promises.push(this.updateChannelStock(channelName, product, newStock));
      }
    }

    await Promise.allSettled(promises);
  }

  // Update stock on specific channel
  private async updateChannelStock(channel: string, product: any, stock: number): Promise<void> {
    try {
      switch (channel) {
        case 'amazon':
          await this.updateAmazonStock(product, stock);
          break;
        case 'walmart':
          await this.updateWalmartStock(product, stock);
          break;
        case 'ebay':
          await this.updateEbayStock(product, stock);
          break;
      }
    } catch (error) {
      console.error(`Failed to update ${channel} stock for ${product.sku}:`, error);
      
      // Record sync failure
      await db.insert(schema.inventoryMovements).values({
        productId: product.id,
        channel,
        quantityChange: 0,
        reason: 'adjustment',
        notes: `Sync failed: ${error.message}`,
        createdAt: new Date()
      });
    }
  }

  // Amazon stock update
  private async updateAmazonStock(product: any, stock: number): Promise<void> {
    const config = this.channels.get('amazon');
    if (!config?.enabled) return;

    // Amazon MWS API call would go here
    // This is a placeholder for the actual Amazon API integration
    console.log(`Would update Amazon stock for ${product.sku} to ${stock}`);
    
    // Example API call structure:
    // const response = await fetch('https://mws.amazonservices.com/...', {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `AWS4-HMAC-SHA256 ${config.apiKey}`,
    //     'Content-Type': 'application/xml'
    //   },
    //   body: buildAmazonInventoryXML(product.sku, stock)
    // });
  }

  // Walmart stock update
  private async updateWalmartStock(product: any, stock: number): Promise<void> {
    const config = this.channels.get('walmart');
    if (!config?.enabled) return;

    console.log(`Would update Walmart stock for ${product.sku} to ${stock}`);
    
    // Walmart API call would go here
    // const response = await fetch(`https://marketplace.walmartapis.com/v3/inventory/${product.sku}`, {
    //   method: 'PUT',
    //   headers: {
    //     'WM_CLIENT_ID': config.apiKey,
    //     'WM_CLIENT_SECRET': config.apiSecret,
    //     'Content-Type': 'application/json'
    //   },
    //   body: JSON.stringify({ quantity: { amount: stock } })
    // });
  }

  // eBay stock update
  private async updateEbayStock(product: any, stock: number): Promise<void> {
    const config = this.channels.get('ebay');
    if (!config?.enabled) return;

    console.log(`Would update eBay stock for ${product.sku} to ${stock}`);
    
    // eBay API call would go here
    // const response = await fetch('https://api.ebay.com/sell/inventory/v1/inventory_item', {
    //   method: 'PUT',
    //   headers: {
    //     'Authorization': `Bearer ${await this.getEbayToken()}`,
    //     'Content-Type': 'application/json'
    //   },
    //   body: JSON.stringify({ availability: { shipToLocationAvailability: { quantity: stock } } })
    // });
  }

  // Check for low stock alerts
  private async checkLowStockAlerts(productId: string, currentStock: number): Promise<void> {
    const product = await db.select()
      .from(schema.products)
      .where(eq(schema.products.id, productId))
      .limit(1);

    if (!product.length) return;

    const lowStockThreshold = 5; // Can be configurable per product
    
    if (currentStock <= lowStockThreshold && currentStock > 0) {
      // Create low stock alert
      await db.insert(schema.inventoryAlerts).values({
        productId,
        alertType: 'low_stock',
        message: `Low stock alert: ${product[0].name} has only ${currentStock} units remaining`,
        threshold: lowStockThreshold,
        currentValue: currentStock,
        resolved: false,
        createdAt: new Date()
      });
    } else if (currentStock === 0) {
      // Create out of stock alert
      await db.insert(schema.inventoryAlerts).values({
        productId,
        alertType: 'out_of_stock',
        message: `Out of stock: ${product[0].name} is completely out of stock`,
        threshold: 0,
        currentValue: 0,
        resolved: false,
        createdAt: new Date()
      });
    }
  }

  // Get inventory alerts
  async getInventoryAlerts(): Promise<any[]> {
    return await db.select({
      id: schema.inventoryAlerts.id,
      productName: schema.products.name,
      alertType: schema.inventoryAlerts.alertType,
      message: schema.inventoryAlerts.message,
      currentValue: schema.inventoryAlerts.currentValue,
      threshold: schema.inventoryAlerts.threshold,
      resolved: schema.inventoryAlerts.resolved,
      createdAt: schema.inventoryAlerts.createdAt
    })
    .from(schema.inventoryAlerts)
    .leftJoin(schema.products, eq(schema.inventoryAlerts.productId, schema.products.id))
    .where(eq(schema.inventoryAlerts.resolved, false))
    .orderBy(schema.inventoryAlerts.createdAt);
  }

  // Bulk stock adjustment
  async bulkStockAdjustment(adjustments: { sku: string; newStock: number; reason?: string }[]): Promise<void> {
    for (const adjustment of adjustments) {
      const product = await db.select()
        .from(schema.products)
        .where(eq(schema.products.sku, adjustment.sku))
        .limit(1);

      if (product.length) {
        const quantityChange = adjustment.newStock - product[0].stock;
        
        await this.recordInventoryMovement({
          sku: adjustment.sku,
          channel: 'website',
          quantityChange,
          reason: 'adjustment',
          notes: adjustment.reason || 'Bulk stock adjustment'
        });
      }
    }
  }

  // Get channel configurations
  getChannelConfigurations(): ChannelConfig[] {
    return Array.from(this.channels.values());
  }

  // Update channel configuration
  async updateChannelConfig(channelName: string, config: Partial<ChannelConfig>): Promise<void> {
    const existing = this.channels.get(channelName);
    if (existing) {
      this.channels.set(channelName, { ...existing, ...config });
    }
  }
}

export const inventorySyncService = new InventorySyncService();