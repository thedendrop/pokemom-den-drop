import * as fs from 'fs';
import * as path from 'path';
import { db } from './db';
import { users, subscribers } from '@shared/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

interface CustomerRecord {
  'Customer ID': string;
  'First Name': string;
  'Last Name': string;
  'Email': string;
  'Accepts Email Marketing': string;
  'Default Address Company': string;
  'Default Address Address1': string;
  'Default Address Address2': string;
  'Default Address City': string;
  'Default Address Province Code': string;
  'Default Address Country Code': string;
  'Default Address Zip': string;
  'Default Address Phone': string;
  'Phone': string;
  'Accepts SMS Marketing': string;
  'Total Spent': string;
  'Total Orders': string;
  'Note': string;
  'Tax Exempt': string;
  'Tags': string;
}

async function importCustomers() {
  console.log('Starting customer import...');
  
  // Read the CSV file
  const csvPath = path.join(process.cwd(), 'attached_assets', 'customers_export_1754715219050.csv');
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  
  // Parse CSV manually since we don't have csv-parse installed
  const lines = csvContent.split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  const records: CustomerRecord[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    
    // Simple CSV parsing - handle quoted values
    const values = [];
    let current = '';
    let inQuotes = false;
    
    for (let j = 0; j < line.length; j++) {
      const char = line[j];
      if (char === '"' && (j === 0 || line[j-1] === ',')) {
        inQuotes = true;
      } else if (char === '"' && inQuotes && (j === line.length - 1 || line[j+1] === ',')) {
        inQuotes = false;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());
    
    const record: any = {};
    headers.forEach((header, index) => {
      record[header] = values[index] || '';
    });
    records.push(record as CustomerRecord);
  }
  
  console.log(`Found ${records.length} customer records to import`);
  
  let imported = 0;
  let skipped = 0;
  let subscribersAdded = 0;
  
  for (const record of records) {
    const email = record.Email?.toLowerCase().trim();
    
    if (!email || email === '') {
      console.log(`Skipping record without email: ${record['Customer ID']}`);
      skipped++;
      continue;
    }
    
    // Clean up phone numbers - remove quotes and plus sign
    const phone = record.Phone?.replace(/['+]/g, '').trim() || 
                  record['Default Address Phone']?.replace(/['+]/g, '').trim() || 
                  null;
    
    // Check if user already exists
    const [existingUser] = await db.select().from(users).where(eq(users.email, email));
    
    if (!existingUser) {
      // Create a temporary password for the user
      const tempPassword = `TempPass${Math.random().toString(36).substring(7)}!`;
      const hashedPassword = await bcrypt.hash(tempPassword, 10);
      
      // Prepare user data
      const firstName = record['First Name']?.trim() || '';
      const lastName = record['Last Name']?.trim() || '';
      
      // Combine address fields
      let address = '';
      if (record['Default Address Address1']) {
        address = record['Default Address Address1'];
        if (record['Default Address Address2']) {
          address += ', ' + record['Default Address Address2'];
        }
        if (record['Default Address City']) {
          address += ', ' + record['Default Address City'];
        }
        if (record['Default Address Province Code']) {
          address += ', ' + record['Default Address Province Code'];
        }
        if (record['Default Address Zip']) {
          address += ' ' + record['Default Address Zip'];
        }
        if (record['Default Address Country Code']) {
          address += ', ' + record['Default Address Country Code'];
        }
      }
      
      try {
        // Insert user
        const [newUser] = await db.insert(users).values({
          email,
          password: hashedPassword,
          firstName: firstName || null,
          lastName: lastName || null,
          phone: phone,
          address: address || null,
          role: 'customer',
          totalSpent: record['Total Spent'] ? record['Total Spent'].toString() : '0',
          totalOrders: parseInt(record['Total Orders']) || 0,
          shopifyCustomerId: record['Customer ID']?.replace(/'/g, ''),
          tags: record.Tags || null,
          notes: record.Note || null
        }).returning();
        
        console.log(`✓ Imported customer: ${email}`);
        imported++;
        
        // Add to subscribers if they accept email marketing
        if (record['Accepts Email Marketing']?.toLowerCase() === 'yes') {
          const [existingSubscriber] = await db.select().from(subscribers).where(eq(subscribers.email, email));
          
          if (!existingSubscriber) {
            await db.insert(subscribers).values({
              email,
              name: `${firstName} ${lastName}`.trim() || null,
              isActive: true
            });
            subscribersAdded++;
            console.log(`  → Added to newsletter subscribers`);
          }
        }
      } catch (error) {
        console.error(`Error importing ${email}:`, error);
        skipped++;
      }
    } else {
      console.log(`⊘ Customer already exists: ${email}`);
      
      // Still check if we should add them to subscribers
      if (record['Accepts Email Marketing']?.toLowerCase() === 'yes') {
        const [existingSubscriber] = await db.select().from(subscribers).where(eq(subscribers.email, email));
        
        if (!existingSubscriber) {
          const firstName = record['First Name']?.trim() || '';
          const lastName = record['Last Name']?.trim() || '';
          
          await db.insert(subscribers).values({
            email,
            name: `${firstName} ${lastName}`.trim() || null,
            isActive: true
          });
          subscribersAdded++;
          console.log(`  → Added existing customer to newsletter subscribers`);
        }
      }
      
      skipped++;
    }
  }
  
  console.log('\n=== Import Summary ===');
  console.log(`Total records: ${records.length}`);
  console.log(`Successfully imported: ${imported}`);
  console.log(`Skipped (existing/invalid): ${skipped}`);
  console.log(`Newsletter subscribers added: ${subscribersAdded}`);
  console.log('=== Import Complete ===\n');
}

// Run the import
importCustomers().catch(console.error);