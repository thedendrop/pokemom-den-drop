import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { BarChart, TrendingUp, DollarSign, ShoppingCart, Users, Package, Download, Calendar } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { format, subDays, subMonths } from 'date-fns';

interface SalesReport {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  salesByDay: Array<{
    date: string;
    revenue: number;
    orders: number;
  }>;
  topProducts: Array<{
    name: string;
    sales: number;
    revenue: number;
  }>;
}

interface CustomerReport {
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  customersByRegion: Array<{
    region: string;
    count: number;
  }>;
  topCustomers: Array<{
    name: string;
    email: string;
    totalSpent: number;
    orderCount: number;
  }>;
}

export default function AdminReports() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState('30days');
  const [reportType, setReportType] = useState('sales');

  // Redirect if not admin
  if (user && (user as any).email !== 'admin@thedendrop.com') {
    window.location.href = '/';
    return null;
  }

  const getDateRange = () => {
    const endDate = new Date();
    let startDate;
    
    switch (dateRange) {
      case '7days':
        startDate = subDays(endDate, 7);
        break;
      case '30days':
        startDate = subDays(endDate, 30);
        break;
      case '90days':
        startDate = subDays(endDate, 90);
        break;
      case '12months':
        startDate = subMonths(endDate, 12);
        break;
      default:
        startDate = subDays(endDate, 30);
    }
    
    return { startDate, endDate };
  };

  const { startDate, endDate } = getDateRange();

  const { data: salesReport, isLoading: salesLoading } = useQuery<SalesReport>({
    queryKey: ['/api/admin/sales-report', startDate.toISOString(), endDate.toISOString()],
    enabled: reportType === 'sales',
    retry: false,
  });

  const { data: customerReport, isLoading: customerLoading } = useQuery<CustomerReport>({
    queryKey: ['/api/admin/customer-report', startDate.toISOString(), endDate.toISOString()],
    enabled: reportType === 'customers',
    retry: false,
  });

  const exportReport = () => {
    let csvContent = '';
    let filename = '';

    if (reportType === 'sales' && salesReport) {
      csvContent = [
        ['Metric', 'Value'],
        ['Total Revenue', `$${salesReport.totalRevenue.toFixed(2)}`],
        ['Total Orders', salesReport.totalOrders.toString()],
        ['Average Order Value', `$${salesReport.averageOrderValue.toFixed(2)}`],
        [''],
        ['Date', 'Revenue', 'Orders'],
        ...salesReport.salesByDay.map(day => [
          day.date,
          `$${day.revenue.toFixed(2)}`,
          day.orders.toString()
        ]),
        [''],
        ['Top Products', 'Sales', 'Revenue'],
        ...salesReport.topProducts.map(product => [
          product.name,
          product.sales.toString(),
          `$${product.revenue.toFixed(2)}`
        ])
      ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
      
      filename = `sales-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    } else if (reportType === 'customers' && customerReport) {
      csvContent = [
        ['Metric', 'Value'],
        ['Total Customers', customerReport.totalCustomers.toString()],
        ['New Customers', customerReport.newCustomers.toString()],
        ['Returning Customers', customerReport.returningCustomers.toString()],
        [''],
        ['Top Customers', 'Email', 'Total Spent', 'Order Count'],
        ...customerReport.topCustomers.map(customer => [
          customer.name,
          customer.email,
          `$${customer.totalSpent.toFixed(2)}`,
          customer.orderCount.toString()
        ])
      ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
      
      filename = `customer-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    }

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: 'Report Exported',
      description: 'Report has been downloaded successfully',
    });
  };

  const isLoading = salesLoading || customerLoading;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports & Analytics</h1>
            <p className="text-gray-600">View detailed business reports and insights</p>
          </div>
          <Button onClick={exportReport} className="flex items-center gap-2" disabled={isLoading}>
            <Download className="h-4 w-4" />
            Export Report
          </Button>
        </div>

        {/* Report Configuration */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart className="h-5 w-5" />
              Report Configuration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="text-sm font-medium mb-2 block">Report Type</label>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sales">Sales Report</SelectItem>
                    <SelectItem value="customers">Customer Report</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1">
                <label className="text-sm font-medium mb-2 block">Date Range</label>
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7days">Last 7 Days</SelectItem>
                    <SelectItem value="30days">Last 30 Days</SelectItem>
                    <SelectItem value="90days">Last 90 Days</SelectItem>
                    <SelectItem value="12months">Last 12 Months</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <div className="text-sm text-gray-600">
                  <Calendar className="h-4 w-4 inline mr-1" />
                  {format(startDate, 'MMM d')} - {format(endDate, 'MMM d, yyyy')}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full" />
          </div>
        )}

        {/* Sales Report */}
        {reportType === 'sales' && salesReport && (
          <>
            {/* Sales Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <DollarSign className="h-8 w-8 text-green-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                      <p className="text-2xl font-bold text-gray-900">
                        ${salesReport.totalRevenue.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <ShoppingCart className="h-8 w-8 text-blue-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Orders</p>
                      <p className="text-2xl font-bold text-gray-900">{salesReport.totalOrders}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <TrendingUp className="h-8 w-8 text-purple-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Avg Order Value</p>
                      <p className="text-2xl font-bold text-gray-900">
                        ${salesReport.averageOrderValue.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Products */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Top Selling Products
                </CardTitle>
                <CardDescription>Best performing products in the selected period</CardDescription>
              </CardHeader>
              <CardContent>
                {salesReport.topProducts.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No product sales data available</p>
                ) : (
                  <div className="space-y-4">
                    {salesReport.topProducts.map((product, index) => (
                      <div key={index} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-medium">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-sm text-gray-500">{product.sales} sales</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${product.revenue.toFixed(2)}</p>
                          <Badge variant="outline">Revenue</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Sales Chart Data */}
            {salesReport.salesByDay.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart className="h-5 w-5" />
                    Sales Over Time
                  </CardTitle>
                  <CardDescription>Daily sales performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {salesReport.salesByDay.slice(-10).map((day, index) => (
                      <div key={index} className="flex justify-between items-center p-3 border rounded">
                        <span className="text-sm font-medium">
                          {format(new Date(day.date), 'MMM d')}
                        </span>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-gray-600">
                            {day.orders} orders
                          </span>
                          <span className="font-medium">
                            ${day.revenue.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {/* Customer Report */}
        {reportType === 'customers' && customerReport && (
          <>
            {/* Customer Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Users className="h-8 w-8 text-blue-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Customers</p>
                      <p className="text-2xl font-bold text-gray-900">{customerReport.totalCustomers}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <TrendingUp className="h-8 w-8 text-green-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">New Customers</p>
                      <p className="text-2xl font-bold text-gray-900">{customerReport.newCustomers}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Users className="h-8 w-8 text-purple-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Returning</p>
                      <p className="text-2xl font-bold text-gray-900">{customerReport.returningCustomers}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Customers */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Top Customers
                </CardTitle>
                <CardDescription>Highest value customers in the selected period</CardDescription>
              </CardHeader>
              <CardContent>
                {customerReport.topCustomers.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No customer data available</p>
                ) : (
                  <div className="space-y-4">
                    {customerReport.topCustomers.map((customer, index) => (
                      <div key={index} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium">{customer.name}</p>
                            <p className="text-sm text-gray-500">{customer.email}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${customer.totalSpent.toFixed(2)}</p>
                          <p className="text-sm text-gray-500">{customer.orderCount} orders</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}