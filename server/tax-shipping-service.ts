import { db } from './db';
import * as schema from '@shared/schema';
import { eq, and, gte, lte, or } from 'drizzle-orm';

export class TaxShippingService {
  // Initialize default tax rates for US states
  async initializeTaxRates() {
    const taxRates = [
      { state: 'AL', stateName: 'Alabama', rate: '0.0400' },
      { state: 'AK', stateName: 'Alaska', rate: '0.0000' },
      { state: 'AZ', stateName: 'Arizona', rate: '0.0560' },
      { state: 'AR', stateName: 'Arkansas', rate: '0.0650' },
      { state: 'CA', stateName: 'California', rate: '0.0725' },
      { state: 'CO', stateName: 'Colorado', rate: '0.0290' },
      { state: 'CT', stateName: 'Connecticut', rate: '0.0635' },
      { state: 'DE', stateName: 'Delaware', rate: '0.0000' },
      { state: 'FL', stateName: 'Florida', rate: '0.0600' },
      { state: 'GA', stateName: 'Georgia', rate: '0.0400' },
      { state: 'HI', stateName: 'Hawaii', rate: '0.0400' },
      { state: 'ID', stateName: 'Idaho', rate: '0.0600' },
      { state: 'IL', stateName: 'Illinois', rate: '0.0625' },
      { state: 'IN', stateName: 'Indiana', rate: '0.0700' },
      { state: 'IA', stateName: 'Iowa', rate: '0.0600' },
      { state: 'KS', stateName: 'Kansas', rate: '0.0650' },
      { state: 'KY', stateName: 'Kentucky', rate: '0.0600' },
      { state: 'LA', stateName: 'Louisiana', rate: '0.0445' },
      { state: 'ME', stateName: 'Maine', rate: '0.0550' },
      { state: 'MD', stateName: 'Maryland', rate: '0.0600' },
      { state: 'MA', stateName: 'Massachusetts', rate: '0.0625' },
      { state: 'MI', stateName: 'Michigan', rate: '0.0600' },
      { state: 'MN', stateName: 'Minnesota', rate: '0.0688' },
      { state: 'MS', stateName: 'Mississippi', rate: '0.0700' },
      { state: 'MO', stateName: 'Missouri', rate: '0.0423' },
      { state: 'MT', stateName: 'Montana', rate: '0.0000' },
      { state: 'NE', stateName: 'Nebraska', rate: '0.0550' },
      { state: 'NV', stateName: 'Nevada', rate: '0.0685' },
      { state: 'NH', stateName: 'New Hampshire', rate: '0.0000' },
      { state: 'NJ', stateName: 'New Jersey', rate: '0.0663' },
      { state: 'NM', stateName: 'New Mexico', rate: '0.0513' },
      { state: 'NY', stateName: 'New York', rate: '0.0400' },
      { state: 'NC', stateName: 'North Carolina', rate: '0.0475' },
      { state: 'ND', stateName: 'North Dakota', rate: '0.0500' },
      { state: 'OH', stateName: 'Ohio', rate: '0.0575' },
      { state: 'OK', stateName: 'Oklahoma', rate: '0.0450' },
      { state: 'OR', stateName: 'Oregon', rate: '0.0000' },
      { state: 'PA', stateName: 'Pennsylvania', rate: '0.0600' },
      { state: 'RI', stateName: 'Rhode Island', rate: '0.0700' },
      { state: 'SC', stateName: 'South Carolina', rate: '0.0600' },
      { state: 'SD', stateName: 'South Dakota', rate: '0.0450' },
      { state: 'TN', stateName: 'Tennessee', rate: '0.0700' },
      { state: 'TX', stateName: 'Texas', rate: '0.0625' },
      { state: 'UT', stateName: 'Utah', rate: '0.0485' },
      { state: 'VT', stateName: 'Vermont', rate: '0.0600' },
      { state: 'VA', stateName: 'Virginia', rate: '0.0430' },
      { state: 'WA', stateName: 'Washington', rate: '0.0650' },
      { state: 'WV', stateName: 'West Virginia', rate: '0.0600' },
      { state: 'WI', stateName: 'Wisconsin', rate: '0.0500' },
      { state: 'WY', stateName: 'Wyoming', rate: '0.0400' },
      { state: 'DC', stateName: 'District of Columbia', rate: '0.0600' },
    ];

    for (const rate of taxRates) {
      const [existing] = await db.select().from(schema.taxRates)
        .where(eq(schema.taxRates.state, rate.state));
      
      if (!existing) {
        await db.insert(schema.taxRates).values(rate);
      }
    }
  }

  // Initialize default shipping rates
  async initializeShippingRates() {
    const shippingRates = [
      {
        name: 'Standard Shipping',
        description: 'USPS First Class Mail (3-5 business days)',
        minWeight: '0',
        maxWeight: '1',
        minTotal: '0',
        maxTotal: '50',
        rate: '4.99',
        estimatedDays: 5,
        displayOrder: 1
      },
      {
        name: 'Express Shipping',
        description: 'USPS Priority Mail (1-3 business days)',
        minWeight: '0',
        maxWeight: '10',
        minTotal: '0',
        maxTotal: null,
        rate: '12.99',
        estimatedDays: 3,
        displayOrder: 2
      },
      {
        name: 'Free Shipping',
        description: 'Free shipping on orders over $50',
        minWeight: '0',
        maxWeight: null,
        minTotal: '50',
        maxTotal: null,
        rate: '0.00',
        estimatedDays: 5,
        displayOrder: 0
      },
      {
        name: 'Heavy Item Shipping',
        description: 'For items over 10 lbs',
        minWeight: '10',
        maxWeight: null,
        minTotal: '0',
        maxTotal: null,
        rate: '24.99',
        estimatedDays: 7,
        displayOrder: 3
      }
    ];

    for (const rate of shippingRates) {
      const [existing] = await db.select().from(schema.shippingRates)
        .where(eq(schema.shippingRates.name, rate.name));
      
      if (!existing) {
        await db.insert(schema.shippingRates).values(rate);
      }
    }
  }

  // Calculate tax for an order
  async calculateTax(subtotal: number, state: string): Promise<number> {
    const [taxRate] = await db.select().from(schema.taxRates)
      .where(and(
        eq(schema.taxRates.state, state.toUpperCase()),
        eq(schema.taxRates.isActive, true)
      ));

    if (!taxRate) {
      return 0; // No tax if state not found
    }

    const rate = parseFloat(taxRate.rate);
    return Math.round(subtotal * rate * 100) / 100; // Round to 2 decimal places
  }

  // Get available shipping rates for an order
  async getShippingRates(subtotal: number, weight: number): Promise<any[]> {
    // Get all active rates
    const allRates = await db.select().from(schema.shippingRates)
      .where(eq(schema.shippingRates.isActive, true))
      .orderBy(schema.shippingRates.displayOrder);

    // Filter rates manually to handle null comparisons
    const rates = allRates.filter(rate => {
      const minWeight = rate.minWeight ? parseFloat(rate.minWeight) : 0;
      const maxWeight = rate.maxWeight ? parseFloat(rate.maxWeight) : Infinity;
      const minTotal = rate.minTotal ? parseFloat(rate.minTotal) : 0;
      const maxTotal = rate.maxTotal ? parseFloat(rate.maxTotal) : Infinity;
      
      return weight >= minWeight && weight <= maxWeight &&
             subtotal >= minTotal && subtotal <= maxTotal;
    });

    return rates;
  }

  // Calculate shipping cost
  async calculateShipping(subtotal: number, weight: number, shippingMethod?: string): Promise<number> {
    const rates = await this.getShippingRates(subtotal, weight);
    
    // If specific method requested
    if (shippingMethod) {
      const selectedRate = rates.find(r => r.name === shippingMethod);
      if (selectedRate) {
        return parseFloat(selectedRate.rate);
      }
    }

    // Return cheapest available rate
    if (rates.length > 0) {
      const cheapest = rates.reduce((min, rate) => 
        parseFloat(rate.rate) < parseFloat(min.rate) ? rate : min
      );
      return parseFloat(cheapest.rate);
    }

    // Default shipping if no rates match
    return 9.99;
  }

  // Calculate total weight of cart items
  async calculateCartWeight(cartItems: any[]): Promise<number> {
    let totalWeight = 0;
    
    for (const item of cartItems) {
      const [product] = await db.select().from(schema.products)
        .where(eq(schema.products.id, item.productId));
      
      if (product && product.weight) {
        totalWeight += parseFloat(product.weight) * item.quantity;
      } else {
        // Default weight if not specified (0.5 lbs per item)
        totalWeight += 0.5 * item.quantity;
      }
    }
    
    return totalWeight;
  }

  // Get tax rate for a state
  async getTaxRate(state: string): Promise<number> {
    const [taxRate] = await db.select().from(schema.taxRates)
      .where(and(
        eq(schema.taxRates.state, state.toUpperCase()),
        eq(schema.taxRates.isActive, true)
      ));

    return taxRate ? parseFloat(taxRate.rate) : 0;
  }

  // Update tax rate for a state
  async updateTaxRate(state: string, rate: number): Promise<void> {
    await db.update(schema.taxRates)
      .set({ 
        rate: rate.toString(),
        updatedAt: new Date()
      })
      .where(eq(schema.taxRates.state, state.toUpperCase()));
  }

  // Create custom shipping rate
  async createShippingRate(data: any): Promise<any> {
    const [rate] = await db.insert(schema.shippingRates)
      .values(data)
      .returning();
    return rate;
  }

  // Update shipping rate
  async updateShippingRate(id: string, data: any): Promise<any> {
    const [rate] = await db.update(schema.shippingRates)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(schema.shippingRates.id, id))
      .returning();
    return rate;
  }

  // Get all tax rates
  async getAllTaxRates(): Promise<any[]> {
    return await db.select().from(schema.taxRates)
      .orderBy(schema.taxRates.stateName);
  }

  // Get all shipping rates
  async getAllShippingRates(): Promise<any[]> {
    return await db.select().from(schema.shippingRates)
      .orderBy(schema.shippingRates.displayOrder);
  }
}

export const taxShippingService = new TaxShippingService();