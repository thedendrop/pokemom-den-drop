import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Building2, 
  Users, 
  Package, 
  ShoppingCart,
  TrendingUp,
  Mail,
  Settings,
  FileText,
  DollarSign,
  AlertCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function AdminDashboard() {
  const { toast } = useToast();

  // Check admin authentication
  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['/api/auth/user'],
    retry: false,
  });

  // Get dashboard stats - simplified for now
  const stats = {
    totalRevenue: '0.00',
    orderCount: 0,
    customerCount: 93,
    newCustomersThisMonth: 0,
    productCount: 11,
    lowStockCount: 0,
    subscriberCount: 0
  };

  // Check QuickBooks connection
  const { data: qbStatus } = useQuery({
    queryKey: ['/api/quickbooks/status'],
    retry: false,
    enabled: !!user,
  });

  if (userLoading) {
    return (
      <div className="container mx-auto p-6 flex items-center justify-center min-h-[400px]">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto p-6">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Admin Access Required</CardTitle>
              <CardDescription>
                Please log in with admin credentials to access the dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/login">
                <Button className="w-full">Go to Login</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Manage your Den Drop store and integrations
        </p>
      </div>

      {/* Quick Stats */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.totalRevenue || '0.00'}</div>
              <p className="text-xs text-muted-foreground">
                {stats.orderCount || 0} orders
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Customers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.customerCount || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats.newCustomersThisMonth || 0} new this month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.productCount || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats.lowStockCount || 0} low stock
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Subscribers</CardTitle>
              <Mail className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.subscriberCount || 0}</div>
              <p className="text-xs text-muted-foreground">
                Newsletter signups
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Admin Tools */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* QuickBooks Integration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              QuickBooks Integration
            </CardTitle>
            <CardDescription>
              Sync orders, customers, and inventory
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              {qbStatus?.connected ? (
                <Badge variant="default" className="mb-2">Connected</Badge>
              ) : (
                <Badge variant="destructive" className="mb-2">Not Connected</Badge>
              )}
            </div>
            <Link href="/admin/quickbooks">
              <Button className="w-full">Manage QuickBooks</Button>
            </Link>
          </CardContent>
        </Card>

        {/* Order Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Order Management
            </CardTitle>
            <CardDescription>
              View and manage customer orders
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Link href="/admin/orders">
                <Button className="w-full" variant="outline">View All Orders</Button>
              </Link>
              <Link href="/admin/returns">
                <Button className="w-full" variant="outline">Manage Returns</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Product Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Product Management
            </CardTitle>
            <CardDescription>
              Manage inventory and pricing
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Link href="/admin/products">
                <Button className="w-full" variant="outline">Manage Products</Button>
              </Link>
              <Link href="/admin/inventory">
                <Button className="w-full" variant="outline">Update Inventory</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Customer Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Customer Management
            </CardTitle>
            <CardDescription>
              View customers and subscribers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Link href="/admin/customers">
                <Button className="w-full" variant="outline">View Customers</Button>
              </Link>
              <Link href="/admin/subscribers">
                <Button className="w-full" variant="outline">Newsletter Subscribers</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Reports & Analytics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Reports & Analytics
            </CardTitle>
            <CardDescription>
              Sales reports and analytics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Link href="/admin/reports">
                <Button className="w-full" variant="outline">Sales Reports</Button>
              </Link>
              <Link href="/admin/analytics">
                <Button className="w-full" variant="outline">Analytics Dashboard</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Store Settings
            </CardTitle>
            <CardDescription>
              Configure store settings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Link href="/admin/tax-shipping">
                <Button className="w-full" variant="outline">Tax & Shipping</Button>
              </Link>
              <Link href="/admin/email-templates">
                <Button className="w-full" variant="outline">Email Templates</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 md:grid-cols-3">
            <Link href="/admin/bulk-import">
              <Button variant="outline" className="w-full justify-start">
                Import Products (CSV)
              </Button>
            </Link>
            <Link href="/admin/bulk-export">
              <Button variant="outline" className="w-full justify-start">
                Export Orders (CSV)
              </Button>
            </Link>
            <Link href="/admin/send-newsletter">
              <Button variant="outline" className="w-full justify-start">
                Send Newsletter
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Alerts */}
      {stats?.lowStockCount > 0 && (
        <Card className="mt-6 border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <AlertCircle className="h-5 w-5" />
              Low Stock Alert
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-yellow-700">
              {stats.lowStockCount} products are running low on stock. 
              <Link href="/admin/inventory">
                <Button variant="link" className="text-yellow-800 p-0 ml-2">
                  View Inventory →
                </Button>
              </Link>
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}