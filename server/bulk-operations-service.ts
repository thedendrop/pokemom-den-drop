import { db } from './db';
import * as schema from '@shared/schema';
import { eq, inArray, and, gte, lte, desc, sql, between } from 'drizzle-orm';
import { parse } from 'csv-parse/sync';
import { stringify } from 'csv-stringify/sync';

export class BulkOperationsService {
  // Export products to CSV
  async exportProducts(): Promise<string> {
    const products = await db.select().from(schema.products)
      .orderBy(schema.products.name);

    const data = products.map(p => ({
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: p.price,
      originalPrice: p.originalPrice,
      cost: p.cost,
      sku: p.sku,
      barcode: p.barcode,
      imageUrl: p.imageUrl,
      additionalImages: p.images?.join(';'),
      categoryId: p.categoryId,
      stockQuantity: p.stockQuantity,
      lowStockThreshold: p.lowStockThreshold,
      trackInventory: p.trackInventory,
      inStock: p.inStock,
      weight: p.weight,
      isFeatured: p.isFeatured,
      isNew: p.isNew,
      isBestseller: p.isBestseller,
      isActive: p.isActive,
      tags: p.tags?.join(';'),
      metaTitle: p.metaTitle,
      metaDescription: p.metaDescription
    }));

    return stringify(data, { header: true });
  }

  // Import products from CSV
  async importProducts(csvData: string): Promise<{ imported: number; errors: string[] }> {
    const errors: string[] = [];
    let imported = 0;

    try {
      // Remove BOM character if present
      const cleanCsvData = csvData.replace(/^\uFEFF/, '');
      
      const records = parse(cleanCsvData, {
        columns: true,
        skip_empty_lines: true,
        trim: true
      });

      console.log('CSV parsing complete. Records found:', records.length);
      if (records.length > 0) {
        console.log('First record:', records[0]);
      }

      for (let index = 0; index < records.length; index++) {
        const record = records[index];
        try {
          // Find or create category
          let categoryId = null;
          if (record.category) {
            const [category] = await db.select().from(schema.categories)
              .where(eq(schema.categories.name, record.category));
            
            if (category) {
              categoryId = category.id;
            } else {
              // Create new category
              const [newCategory] = await db.insert(schema.categories)
                .values({
                  name: record.category,
                  slug: record.category.toLowerCase().replace(/\s+/g, '-')
                })
                .returning();
              categoryId = newCategory.id;
            }
          }

          // Handle different CSV column formats
          const name = record.name || record.Name;
          const price = record.price || record.Price;
          const stockQuantity = parseInt(record.stockQuantity || record['Qty Ordered'] || record.quantity || '0');
          const imageUrl = record.imageUrl || record.Image || record.image || '/placeholder.png';
          
          // Skip empty rows
          if (!name || name.trim() === '') {
            continue;
          }

          // Insert or update product
          const productData = {
            name: name.trim(),
            slug: record.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            description: record.description || record.Description || `High-quality ${name}`,
            price: price?.toString().replace('$', '') || '0.00',
            originalPrice: record.originalPrice?.toString().replace('$', '') || null,
            cost: record.cost?.toString().replace('$', '') || null,
            sku: record.sku || record.SKU || null,
            barcode: record.barcode || null,
            imageUrl: imageUrl,
            images: record.additionalImages ? record.additionalImages.split(';') : null,
            categoryId,
            stockQuantity: stockQuantity,
            lowStockThreshold: parseInt(record.lowStockThreshold) || 5,
            trackInventory: record.trackInventory !== 'false',
            inStock: stockQuantity > 0,
            weight: record.weight || null,
            isFeatured: record.isFeatured === 'true',
            isNew: record.isNew === 'true',
            isBestseller: record.isBestseller === 'true',
            isActive: record.isActive !== 'false',
            tags: record.tags ? record.tags.split(';') : ['collectibles', 'funko'],
            metaTitle: record.metaTitle || null,
            metaDescription: record.metaDescription || null
          };

          if (record.sku) {
            // Update if SKU exists
            const [existing] = await db.select().from(schema.products)
              .where(eq(schema.products.sku, record.sku));
            
            if (existing) {
              await db.update(schema.products)
                .set({ ...productData, updatedAt: new Date() })
                .where(eq(schema.products.id, existing.id));
            } else {
              await db.insert(schema.products).values(productData);
            }
          } else {
            await db.insert(schema.products).values(productData);
          }

          imported++;
        } catch (error: any) {
          errors.push(`Row ${index + 2}: ${error?.message || 'Unknown error'}`);
        }
      }
    } catch (error: any) {
      errors.push(`Parse error: ${error?.message || 'Unknown error'}`);
    }

    return { imported, errors };
  }

  // Export customers to CSV
  async exportCustomers(): Promise<string> {
    const customers = await db.select().from(schema.users)
      .where(eq(schema.users.role, 'customer'))
      .orderBy(schema.users.email);

    const data = customers.map(c => ({
      email: c.email,
      firstName: c.firstName,
      lastName: c.lastName,
      phone: c.phone,
      address: c.address,
      totalSpent: c.totalSpent,
      totalOrders: c.totalOrders,
      tags: c.tags,
      notes: c.notes,
      isActive: c.isActive,
      emailVerified: c.emailVerified,
      createdAt: c.createdAt?.toISOString(),
      lastLogin: c.lastLogin?.toISOString()
    }));

    return stringify(data, { header: true });
  }

  // Export orders to CSV
  async exportOrders(startDate?: Date, endDate?: Date): Promise<string> {
    let query = db.select().from(schema.orders);
    
    if (startDate && endDate) {
      query = query.where(
        and(
          gte(schema.orders.createdAt, startDate),
          lte(schema.orders.createdAt, endDate)
        )
      ) as any;
    }

    const orders = await query.orderBy(desc(schema.orders.createdAt));

    const data = orders.map(o => ({
      orderNumber: o.orderNumber,
      customerName: o.customerName,
      customerEmail: o.customerEmail,
      subtotal: o.subtotal,
      tax: o.tax,
      shipping: o.shipping,
      discount: o.discount,
      total: o.total,
      status: o.status,
      paymentStatus: o.paymentStatus,
      paymentMethod: o.paymentMethod,
      trackingNumber: o.trackingNumber,
      notes: o.notes,
      createdAt: o.createdAt?.toISOString()
    }));

    return stringify(data, { header: true });
  }

  // Bulk update product prices
  async bulkUpdatePrices(updates: { productId: string; price: string; originalPrice?: string }[]): Promise<number> {
    let updated = 0;

    for (const update of updates) {
      await db.update(schema.products)
        .set({
          price: update.price,
          originalPrice: update.originalPrice || undefined,
          updatedAt: new Date()
        })
        .where(eq(schema.products.id, update.productId));
      updated++;
    }

    return updated;
  }

  // Bulk update product stock
  async bulkUpdateStock(updates: { productId: string; stockQuantity: number }[]): Promise<number> {
    let updated = 0;

    for (const update of updates) {
      await db.update(schema.products)
        .set({
          stockQuantity: update.stockQuantity,
          inStock: update.stockQuantity > 0,
          updatedAt: new Date()
        })
        .where(eq(schema.products.id, update.productId));
      updated++;
    }

    return updated;
  }

  // Bulk activate/deactivate products
  async bulkUpdateProductStatus(productIds: string[], isActive: boolean): Promise<number> {
    const result = await db.update(schema.products)
      .set({
        isActive,
        updatedAt: new Date()
      })
      .where(inArray(schema.products.id, productIds));

    return result.rowCount ?? 0;
  }

  // Bulk delete products
  async bulkDeleteProducts(productIds: string[]): Promise<number> {
    const result = await db.delete(schema.products)
      .where(inArray(schema.products.id, productIds));

    return result.rowCount ?? 0;
  }

  // Export inventory report
  async exportInventoryReport(): Promise<string> {
    const products = await db.select({
      name: schema.products.name,
      sku: schema.products.sku,
      category: schema.categories.name,
      stockQuantity: schema.products.stockQuantity,
      lowStockThreshold: schema.products.lowStockThreshold,
      cost: schema.products.cost,
      price: schema.products.price,
      inventoryValue: sql<number>`${schema.products.stockQuantity} * COALESCE(${schema.products.cost}, ${schema.products.price})::numeric`,
      status: sql<string>`
        CASE 
          WHEN ${schema.products.stockQuantity} = 0 THEN 'Out of Stock'
          WHEN ${schema.products.stockQuantity} <= ${schema.products.lowStockThreshold} THEN 'Low Stock'
          ELSE 'In Stock'
        END
      `
    }).from(schema.products)
      .leftJoin(schema.categories, eq(schema.products.categoryId, schema.categories.id))
      .where(eq(schema.products.isActive, true))
      .orderBy(schema.products.name);

    return stringify(products, { header: true });
  }

  // Bulk update order status
  async bulkUpdateOrderStatus(orderIds: string[], status: string): Promise<number> {
    const result = await db.update(schema.orders)
      .set({
        status,
        updatedAt: new Date()
      })
      .where(inArray(schema.orders.id, orderIds));

    return result.rowCount ?? 0;
  }

  // Import tax rates from CSV
  async importTaxRates(csvData: string): Promise<{ imported: number; errors: string[] }> {
    const errors: string[] = [];
    let imported = 0;

    try {
      const records = parse(csvData, {
        columns: true,
        skip_empty_lines: true,
        trim: true
      });

      for (let index = 0; index < records.length; index++) {
        const record = records[index];
        try {
          await db.insert(schema.taxRates)
            .values({
              state: record.state.toUpperCase(),
              stateName: record.stateName,
              rate: record.rate,
              isActive: record.isActive !== 'false'
            })
            .onConflictDoUpdate({
              target: schema.taxRates.state,
              set: {
                stateName: record.stateName,
                rate: record.rate,
                isActive: record.isActive !== 'false',
                updatedAt: new Date()
              }
            });
          imported++;
        } catch (error: any) {
          errors.push(`Row ${index + 2}: ${error?.message || 'Unknown error'}`);
        }
      }
    } catch (error: any) {
      errors.push(`Parse error: ${error?.message || 'Unknown error'}`);
    }

    return { imported, errors };
  }
}

export const bulkOperationsService = new BulkOperationsService();