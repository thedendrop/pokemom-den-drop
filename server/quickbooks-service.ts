import { db } from './db';
import * as schema from '@shared/schema';
import { eq } from 'drizzle-orm';
import OAuthClient from 'intuit-oauth';
import QuickBooks from 'node-quickbooks';

export class QuickBooksService {
  private oauthClient: any;
  private qbo: any;
  private companyId: string = '';
  
  constructor() {
    try {
      if (process.env.QUICKBOOKS_CLIENT_ID && process.env.QUICKBOOKS_CLIENT_SECRET) {
        this.oauthClient = new OAuthClient({
          clientId: process.env.QUICKBOOKS_CLIENT_ID,
          clientSecret: process.env.QUICKBOOKS_CLIENT_SECRET,
          environment: process.env.QUICKBOOKS_ENVIRONMENT || 'sandbox',
          redirectUri: process.env.QUICKBOOKS_REDIRECT_URI || `https://${process.env.REPLIT_DOMAINS?.split(',')[0] || 'thedendrop.com'}/api/quickbooks/callback`
        });
        console.log('QuickBooks OAuth client initialized successfully');
      } else {
        console.error('QuickBooks credentials not found in environment');
      }
    } catch (error) {
      console.error('Failed to initialize QuickBooks OAuth client:', error);
      this.oauthClient = null;
    }
  }

  // Get authorization URL for OAuth flow
  getAuthorizationUrl(): string {
    if (!this.oauthClient) {
      throw new Error('QuickBooks not configured');
    }
    
    return this.oauthClient.authorizeUri({
      scope: [
        OAuthClient.scopes.Accounting,
        OAuthClient.scopes.OpenId,
        OAuthClient.scopes.Profile,
        OAuthClient.scopes.Email
      ],
      state: 'dendrop-' + Date.now()
    });
  }

  // Handle OAuth callback and store tokens
  async handleCallback(url: string): Promise<void> {
    if (!this.oauthClient) {
      throw new Error('QuickBooks not configured');
    }

    const authResponse = await this.oauthClient.createToken(url);
    
    // Store tokens in database
    await db.insert(schema.integrations)
      .values({
        name: 'quickbooks',
        accessToken: authResponse.getJson().access_token,
        refreshToken: authResponse.getJson().refresh_token,
        companyId: authResponse.getJson().realmId,
        expiresAt: new Date(Date.now() + authResponse.getJson().expires_in * 1000),
        data: authResponse.getJson()
      })
      .onConflictDoUpdate({
        target: schema.integrations.name,
        set: {
          accessToken: authResponse.getJson().access_token,
          refreshToken: authResponse.getJson().refresh_token,
          companyId: authResponse.getJson().realmId,
          expiresAt: new Date(Date.now() + authResponse.getJson().expires_in * 1000),
          data: authResponse.getJson(),
          updatedAt: new Date()
        }
      });

    this.companyId = authResponse.getJson().realmId;
    await this.initializeQBO();
  }

  // Initialize QuickBooks API client
  async initializeQBO(): Promise<void> {
    const [integration] = await db.select().from(schema.integrations)
      .where(eq(schema.integrations.name, 'quickbooks'));
    
    if (!integration) {
      throw new Error('QuickBooks not connected');
    }

    // Check if token needs refresh
    if (integration.expiresAt < new Date()) {
      await this.refreshToken();
      return;
    }

    this.qbo = new QuickBooks(
      process.env.QUICKBOOKS_CLIENT_ID,
      process.env.QUICKBOOKS_CLIENT_SECRET,
      integration.accessToken,
      false, // no token secret for OAuth 2.0
      integration.companyId,
      process.env.QUICKBOOKS_ENVIRONMENT === 'production',
      false, // don't enable debug
      null, // minor version
      '2.0', // OAuth version
      integration.refreshToken
    );

    this.companyId = integration.companyId;
  }

  // Refresh access token with retry logic
  async refreshToken(): Promise<void> {
    const [integration] = await db.select().from(schema.integrations)
      .where(eq(schema.integrations.name, 'quickbooks'));
    
    if (!integration || !integration.refreshToken) {
      throw new Error('No refresh token available - please reconnect to QuickBooks');
    }

    try {
      const authResponse = await this.oauthClient.refreshUsingToken(integration.refreshToken);
      
      // Update tokens in database
      await db.update(schema.integrations)
        .set({
          accessToken: authResponse.getJson().access_token,
          refreshToken: authResponse.getJson().refresh_token,
          expiresAt: new Date(Date.now() + authResponse.getJson().expires_in * 1000),
          data: authResponse.getJson(),
          updatedAt: new Date()
        })
        .where(eq(schema.integrations.name, 'quickbooks'));

      await this.initializeQBO();
    } catch (error: any) {
      // Handle expired refresh token or invalid grant errors
      if (error.authResponse?.json?.error === 'invalid_grant' || 
          error.message?.includes('refresh token')) {
        // Clear invalid tokens and require reconnection
        await db.delete(schema.integrations)
          .where(eq(schema.integrations.name, 'quickbooks'));
        throw new Error('QuickBooks authentication expired. Please reconnect to QuickBooks.');
      }
      throw error;
    }
  }

  // Sync customer to QuickBooks
  async syncCustomer(user: any): Promise<string> {
    if (!this.qbo) {
      await this.initializeQBO();
    }

    // Check if customer already exists
    const existingCustomer = await new Promise((resolve, reject) => {
      this.qbo.findCustomers({
        EmailAddress: user.email
      }, (err: any, customers: any) => {
        if (err) reject(err);
        else resolve(customers?.QueryResponse?.Customer?.[0]);
      });
    });

    if (existingCustomer) {
      // Update existing customer
      const customer = {
        ...existingCustomer,
        GivenName: user.firstName || '',
        FamilyName: user.lastName || '',
        DisplayName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
        PrimaryPhone: {
          FreeFormNumber: user.phone || ''
        }
      };

      return new Promise((resolve, reject) => {
        this.qbo.updateCustomer(customer, (err: any, updated: any) => {
          if (err) reject(err);
          else resolve(updated.Id);
        });
      });
    } else {
      // Create new customer
      const customer = {
        GivenName: user.firstName || '',
        FamilyName: user.lastName || '',
        DisplayName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
        PrimaryEmailAddr: {
          Address: user.email
        },
        PrimaryPhone: {
          FreeFormNumber: user.phone || ''
        }
      };

      return new Promise((resolve, reject) => {
        this.qbo.createCustomer(customer, (err: any, created: any) => {
          if (err) reject(err);
          else resolve(created.Id);
        });
      });
    }
  }

  // Sync product to QuickBooks
  async syncProduct(product: any): Promise<string> {
    if (!this.qbo) {
      await this.initializeQBO();
    }

    // Check if item already exists
    const existingItem = await new Promise((resolve, reject) => {
      this.qbo.findItems({
        Name: product.name
      }, (err: any, items: any) => {
        if (err) reject(err);
        else resolve(items?.QueryResponse?.Item?.[0]);
      });
    });

    // Get income account (create if doesn't exist)
    const incomeAccount = await this.getOrCreateAccount('Product Sales', 'Income');

    if (existingItem) {
      // Update existing item
      const item = {
        ...existingItem,
        Description: product.description || '',
        UnitPrice: parseFloat(product.price),
        QtyOnHand: product.stockQuantity,
        Type: 'Inventory',
        TrackQtyOnHand: product.trackInventory
      };

      return new Promise((resolve, reject) => {
        this.qbo.updateItem(item, (err: any, updated: any) => {
          if (err) reject(err);
          else resolve(updated.Id);
        });
      });
    } else {
      // Create new item
      const item = {
        Name: product.name,
        Description: product.description || '',
        Type: 'Inventory',
        TrackQtyOnHand: product.trackInventory,
        QtyOnHand: product.stockQuantity,
        InvStartDate: new Date().toISOString().split('T')[0],
        UnitPrice: parseFloat(product.price),
        PurchaseCost: parseFloat(product.cost || '0'),
        IncomeAccountRef: {
          value: incomeAccount
        },
        AssetAccountRef: {
          value: await this.getOrCreateAccount('Inventory Asset', 'Other Current Asset')
        },
        ExpenseAccountRef: {
          value: await this.getOrCreateAccount('Cost of Goods Sold', 'Cost of Goods Sold')
        }
      };

      return new Promise((resolve, reject) => {
        this.qbo.createItem(item, (err: any, created: any) => {
          if (err) reject(err);
          else resolve(created.Id);
        });
      });
    }
  }

  // Create invoice from order
  async createInvoice(order: any, orderItems: any[]): Promise<string> {
    if (!this.qbo) {
      await this.initializeQBO();
    }

    // Get or create customer
    const [user] = await db.select().from(schema.users)
      .where(eq(schema.users.id, order.userId));
    
    let customerId;
    if (user) {
      customerId = await this.syncCustomer(user);
    } else {
      // Create guest customer
      customerId = await this.syncCustomer({
        email: order.customerEmail,
        firstName: order.customerName?.split(' ')[0],
        lastName: order.customerName?.split(' ').slice(1).join(' '),
        phone: order.customerPhone
      });
    }

    // Sync products and prepare line items
    const lines = [];
    for (const item of orderItems) {
      const [product] = await db.select().from(schema.products)
        .where(eq(schema.products.id, item.productId));
      
      if (product) {
        const itemId = await this.syncProduct(product);
        lines.push({
          Amount: parseFloat(item.total),
          DetailType: 'SalesItemLineDetail',
          SalesItemLineDetail: {
            ItemRef: {
              value: itemId
            },
            Qty: item.quantity,
            UnitPrice: parseFloat(item.price)
          }
        });
      }
    }

    // Add shipping line if applicable
    if (parseFloat(order.shipping) > 0) {
      lines.push({
        Amount: parseFloat(order.shipping),
        DetailType: 'SalesItemLineDetail',
        SalesItemLineDetail: {
          ItemRef: {
            value: await this.getOrCreateServiceItem('Shipping', order.shipping)
          }
        }
      });
    }

    // Create invoice
    const invoice = {
      Line: lines,
      CustomerRef: {
        value: customerId
      },
      DocNumber: order.orderNumber,
      TxnDate: new Date(order.createdAt).toISOString().split('T')[0],
      DueDate: new Date(order.createdAt).toISOString().split('T')[0],
      TotalAmt: parseFloat(order.total),
      EmailStatus: 'NotSet',
      PrintStatus: 'NotSet',
      Balance: order.paymentStatus === 'paid' ? 0 : parseFloat(order.total)
    };

    const createdInvoice: any = await new Promise((resolve, reject) => {
      this.qbo.createInvoice(invoice, (err: any, created: any) => {
        if (err) reject(err);
        else resolve(created);
      });
    });

    // If order is paid, create payment
    if (order.paymentStatus === 'paid') {
      await this.createPayment(createdInvoice.Id, customerId, order.total);
    }

    return createdInvoice.Id;
  }

  // Create payment for invoice
  async createPayment(invoiceId: string, customerId: string, amount: string): Promise<void> {
    const payment = {
      TotalAmt: parseFloat(amount),
      CustomerRef: {
        value: customerId
      },
      Line: [{
        Amount: parseFloat(amount),
        LinkedTxn: [{
          TxnId: invoiceId,
          TxnType: 'Invoice'
        }]
      }]
    };

    await new Promise((resolve, reject) => {
      this.qbo.createPayment(payment, (err: any, created: any) => {
        if (err) reject(err);
        else resolve(created);
      });
    });
  }

  // Get or create account
  async getOrCreateAccount(name: string, accountType: string): Promise<string> {
    // Check if account exists
    const existingAccount: any = await new Promise((resolve, reject) => {
      this.qbo.findAccounts({
        Name: name
      }, (err: any, accounts: any) => {
        if (err) reject(err);
        else resolve(accounts?.QueryResponse?.Account?.[0]);
      });
    });

    if (existingAccount) {
      return existingAccount.Id;
    }

    // Create new account
    const account = {
      Name: name,
      AccountType: accountType
    };

    const created: any = await new Promise((resolve, reject) => {
      this.qbo.createAccount(account, (err: any, created: any) => {
        if (err) reject(err);
        else resolve(created);
      });
    });

    return created.Id;
  }

  // Get or create service item
  async getOrCreateServiceItem(name: string, price: string): Promise<string> {
    // Check if item exists
    const existingItem: any = await new Promise((resolve, reject) => {
      this.qbo.findItems({
        Name: name
      }, (err: any, items: any) => {
        if (err) reject(err);
        else resolve(items?.QueryResponse?.Item?.[0]);
      });
    });

    if (existingItem) {
      return existingItem.Id;
    }

    // Create new service item
    const item = {
      Name: name,
      Type: 'Service',
      IncomeAccountRef: {
        value: await this.getOrCreateAccount(name + ' Income', 'Income')
      },
      UnitPrice: parseFloat(price)
    };

    const created: any = await new Promise((resolve, reject) => {
      this.qbo.createItem(item, (err: any, created: any) => {
        if (err) reject(err);
        else resolve(created);
      });
    });

    return created.Id;
  }

  // Sync all products to QuickBooks
  async syncAllProducts(): Promise<{ synced: number; errors: string[] }> {
    const products = await db.select().from(schema.products);
    let synced = 0;
    const errors: string[] = [];

    for (const product of products) {
      try {
        await this.syncProduct(product);
        synced++;
      } catch (error: any) {
        errors.push(`${product.name}: ${error.message}`);
      }
    }

    return { synced, errors };
  }

  // Sync all customers to QuickBooks
  async syncAllCustomers(): Promise<{ synced: number; errors: string[] }> {
    const customers = await db.select().from(schema.users)
      .where(eq(schema.users.role, 'customer'));
    let synced = 0;
    const errors: string[] = [];

    for (const customer of customers) {
      try {
        await this.syncCustomer(customer);
        synced++;
      } catch (error: any) {
        errors.push(`${customer.email}: ${error.message}`);
      }
    }

    return { synced, errors };
  }

  // Get QuickBooks company info
  async getCompanyInfo(): Promise<any> {
    if (!this.qbo) {
      await this.initializeQBO();
    }

    return new Promise((resolve, reject) => {
      this.qbo.getCompanyInfo(this.companyId, (err: any, company: any) => {
        if (err) reject(err);
        else resolve(company);
      });
    });
  }

  // Get sales report from QuickBooks
  async getSalesReport(startDate: Date, endDate: Date): Promise<any> {
    if (!this.qbo) {
      await this.initializeQBO();
    }

    return new Promise((resolve, reject) => {
      this.qbo.reportProfitAndLoss({
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0]
      }, (err: any, report: any) => {
        if (err) reject(err);
        else resolve(report);
      });
    });
  }

  // Check connection status
  async isConnected(): Promise<boolean> {
    try {
      const [integration] = await db.select().from(schema.integrations)
        .where(eq(schema.integrations.name, 'quickbooks'));
      
      if (!integration) return false;
      
      // Check if token is still valid
      if (integration.expiresAt < new Date()) {
        // Try to refresh
        await this.refreshToken();
      }
      
      // Test connection
      await this.getCompanyInfo();
      return true;
    } catch (error) {
      return false;
    }
  }

  // Disconnect QuickBooks
  async disconnect(): Promise<void> {
    await db.delete(schema.integrations)
      .where(eq(schema.integrations.name, 'quickbooks'));
    
    this.qbo = null;
    this.companyId = '';
  }
}

export const quickBooksService = new QuickBooksService();