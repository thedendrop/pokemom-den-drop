import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Building2, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  Users, 
  Package, 
  FileText,
  TrendingUp,
  Link,
  Unlink,
  AlertCircle,
  Loader2,
  Calendar
} from 'lucide-react';
import { format } from 'date-fns';

export default function AdminQuickBooks() {
  const { toast } = useToast();
  const [syncing, setSyncing] = useState<string | null>(null);

  // Check for URL parameters on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const quickbooksParam = urlParams.get('quickbooks');
    
    if (quickbooksParam === 'connected') {
      toast({
        title: 'QuickBooks Connected!',
        description: 'Successfully connected to QuickBooks Online',
      });
      // Remove the parameter from URL
      window.history.replaceState({}, '', '/admin/quickbooks');
    } else if (quickbooksParam === 'error') {
      toast({
        title: 'Connection Failed',
        description: 'Failed to connect to QuickBooks. Please try again.',
        variant: 'destructive',
      });
      // Remove the parameter from URL
      window.history.replaceState({}, '', '/admin/quickbooks');
    }
  }, [toast]);

  // Check QuickBooks connection status
  const { data: status, isLoading: statusLoading, refetch: refetchStatus } = useQuery({
    queryKey: ['/api/quickbooks/status'],
    retry: false,
  });

  // Connect to QuickBooks - use server endpoint for proper OAuth
  const connectToQuickBooks = async () => {
    try {
      // Get the auth URL from the server which has the correct credentials
      const response = await fetch('/api/quickbooks/auth');
      const data = await response.json();
      
      if (data.authUrl) {
        // Open QuickBooks OAuth in new window
        window.open(data.authUrl, '_blank', 'width=800,height=600');
        
        toast({
          title: 'Connecting to QuickBooks',
          description: 'Please authorize access in the new window',
        });
      } else {
        throw new Error('No auth URL received');
      }
    } catch (error) {
      toast({
        title: 'Connection Failed',
        description: 'Failed to initiate QuickBooks connection. Please try again.',
        variant: 'destructive',
      });
    }
  };

  // Disconnect QuickBooks
  const disconnectMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', '/api/quickbooks/disconnect');
    },
    onSuccess: () => {
      toast({
        title: 'Disconnected',
        description: 'QuickBooks has been disconnected successfully',
      });
      refetchStatus();
    },
    onError: () => {
      toast({
        title: 'Disconnection Failed',
        description: 'Failed to disconnect QuickBooks',
        variant: 'destructive',
      });
    },
  });

  // Sync products
  const syncProductsMutation = useMutation({
    mutationFn: async () => {
      setSyncing('products');
      return await apiRequest('POST', '/api/quickbooks/sync-products') as { synced: number; errors?: string[] };
    },
    onSuccess: (data) => {
      setSyncing(null);
      toast({
        title: 'Products Synced',
        description: `Successfully synced ${data.synced} products`,
      });
      if (data.errors && data.errors.length > 0) {
        toast({
          title: 'Some Errors Occurred',
          description: `${data.errors.length} products failed to sync`,
          variant: 'destructive',
        });
      }
    },
    onError: () => {
      setSyncing(null);
      toast({
        title: 'Sync Failed',
        description: 'Failed to sync products with QuickBooks',
        variant: 'destructive',
      });
    },
  });

  // Sync customers
  const syncCustomersMutation = useMutation({
    mutationFn: async () => {
      setSyncing('customers');
      return await apiRequest('POST', '/api/quickbooks/sync-customers') as { synced: number; errors?: string[] };
    },
    onSuccess: (data) => {
      setSyncing(null);
      toast({
        title: 'Customers Synced',
        description: `Successfully synced ${data.synced} customers`,
      });
      if (data.errors && data.errors.length > 0) {
        toast({
          title: 'Some Errors Occurred',
          description: `${data.errors.length} customers failed to sync`,
          variant: 'destructive',
        });
      }
    },
    onError: () => {
      setSyncing(null);
      toast({
        title: 'Sync Failed',
        description: 'Failed to sync customers with QuickBooks',
        variant: 'destructive',
      });
    },
  });

  // Get recent orders for invoice creation
  const { data: orders } = useQuery({
    queryKey: ['/api/orders/recent'],
    enabled: status?.connected as boolean,
  }) as { data: any[] | undefined };

  // Create invoice from order
  const createInvoiceMutation = useMutation({
    mutationFn: async (orderId: string) => {
      return await apiRequest('POST', `/api/quickbooks/create-invoice/${orderId}`) as { invoiceId: string };
    },
    onSuccess: (data, orderId) => {
      toast({
        title: 'Invoice Created',
        description: `Invoice ${data.invoiceId} created successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/orders/recent'] });
    },
    onError: () => {
      toast({
        title: 'Invoice Creation Failed',
        description: 'Failed to create invoice in QuickBooks',
        variant: 'destructive',
      });
    },
  });

  if (statusLoading) {
    return (
      <div className="container mx-auto p-6 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">QuickBooks Integration</h1>
        <p className="text-muted-foreground">
          Manage your QuickBooks Online connection and sync your e-commerce data
        </p>
      </div>

      {/* Connection Status Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Connection Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {status?.connected ? (
                <>
                  <Badge variant="default" className="gap-1">
                    <CheckCircle className="h-3 w-3" />
                    Connected
                  </Badge>
                  {status?.company && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Company:</span>{' '}
                      <span className="font-medium">{status.company.CompanyName}</span>
                    </div>
                  )}
                </>
              ) : (
                <Badge variant="destructive" className="gap-1">
                  <XCircle className="h-3 w-3" />
                  Not Connected
                </Badge>
              )}
            </div>
            <div className="flex gap-2">
              {status?.connected ? (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => refetchStatus()}
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh Status
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => disconnectMutation.mutate()}
                    disabled={disconnectMutation.isPending}
                  >
                    <Unlink className="h-4 w-4 mr-2" />
                    Disconnect
                  </Button>
                </>
              ) : (
                <Button
                  onClick={connectToQuickBooks}
                  className="gap-2 bg-green-600 hover:bg-green-700"
                >
                  <Link className="h-4 w-4" />
                  Connect to QuickBooks
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* QuickBooks Setup Instructions */}
      {!status?.connected && (
        <Card className="mb-6 border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800">Setup Instructions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-blue-700">
            <p>1. Click "Connect to QuickBooks" button above</p>
            <p>2. A new window will open - log in to your QuickBooks account</p>
            <p>3. Select your company and authorize Den Drop access</p>
            <p>4. Once connected, you can sync products, customers, and create invoices automatically</p>
            <div className="mt-4 p-3 bg-yellow-100 rounded-lg text-yellow-800">
              <p className="font-semibold">Your QuickBooks Credentials:</p>
              <p className="text-sm mt-1">Client ID: ABBQJaTvQAAVUH0TzC2nOkM4ZK9swyO1hjtUOWYsiAn0U7GNYy</p>
              <p className="text-sm">Environment: Sandbox (for testing)</p>
              <p className="text-sm">Status: Ready to connect</p>
            </div>
          </CardContent>
        </Card>
      )}

      {status?.connected ? (
        <Tabs defaultValue="sync" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="sync">Data Sync</TabsTrigger>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="sync" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {/* Product Sync Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Product Sync
                  </CardTitle>
                  <CardDescription>
                    Sync your product catalog with QuickBooks inventory
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={() => syncProductsMutation.mutate()}
                    disabled={syncProductsMutation.isPending || syncing !== null}
                    className="w-full"
                  >
                    {syncing === 'products' ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Syncing Products...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Sync All Products
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Customer Sync Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Customer Sync
                  </CardTitle>
                  <CardDescription>
                    Sync your customer database with QuickBooks
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={() => syncCustomersMutation.mutate()}
                    disabled={syncCustomersMutation.isPending || syncing !== null}
                    className="w-full"
                  >
                    {syncing === 'customers' ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Syncing Customers...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Sync All Customers
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Automatic Sync</AlertTitle>
              <AlertDescription>
                New orders are automatically synced to QuickBooks as invoices when they are placed.
                Customer and product data is synced when orders are created.
              </AlertDescription>
            </Alert>
          </TabsContent>

          <TabsContent value="invoices" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Recent Orders
                </CardTitle>
                <CardDescription>
                  Create QuickBooks invoices from your recent orders
                </CardDescription>
              </CardHeader>
              <CardContent>
                {orders && orders.length > 0 ? (
                  <div className="space-y-2">
                    {orders.slice(0, 10).map((order: any) => (
                      <div
                        key={order.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div>
                          <div className="font-medium">Order #{order.orderNumber}</div>
                          <div className="text-sm text-muted-foreground">
                            {order.customerName} • ${order.total} •{' '}
                            {format(new Date(order.createdAt), 'MMM d, yyyy')}
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => createInvoiceMutation.mutate(order.id)}
                          disabled={createInvoiceMutation.isPending || order.quickbooksInvoiceId}
                        >
                          {order.quickbooksInvoiceId ? (
                            <>
                              <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                              Invoice Created
                            </>
                          ) : (
                            <>
                              <FileText className="h-4 w-4 mr-2" />
                              Create Invoice
                            </>
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    No recent orders found
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Financial Reports
                </CardTitle>
                <CardDescription>
                  View financial reports from QuickBooks
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <Button variant="outline" className="justify-start">
                    <Calendar className="h-4 w-4 mr-2" />
                    Profit & Loss Report
                  </Button>
                  <Button variant="outline" className="justify-start">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Sales Summary
                  </Button>
                  <Button variant="outline" className="justify-start">
                    <Users className="h-4 w-4 mr-2" />
                    Customer Balance Summary
                  </Button>
                  <Button variant="outline" className="justify-start">
                    <Package className="h-4 w-4 mr-2" />
                    Inventory Valuation
                  </Button>
                </div>
                <Alert className="mt-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Reports open directly in QuickBooks for detailed analysis and customization
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      ) : (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Connect to QuickBooks</AlertTitle>
          <AlertDescription>
            Connect your QuickBooks Online account to start syncing orders, customers, and products.
            You'll be able to automatically create invoices, track inventory, and generate financial reports.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}