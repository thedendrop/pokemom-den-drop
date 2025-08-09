import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Download, FileText, Package, Users, ShoppingCart } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { format } from 'date-fns';

type ExportType = 'products' | 'orders' | 'customers';

interface ExportOptions {
  type: ExportType;
  dateRange?: string;
  includeImages?: boolean;
  includeVariants?: boolean;
  status?: string;
}

export default function AdminBulkExport() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [exportType, setExportType] = useState<ExportType>('products');
  const [dateRange, setDateRange] = useState('all');
  const [includeImages, setIncludeImages] = useState(true);
  const [includeVariants, setIncludeVariants] = useState(true);
  const [orderStatus, setOrderStatus] = useState('all');

  // Redirect if not admin
  if (user && (user as any).email !== 'admin@thedendrop.com') {
    window.location.href = '/';
    return null;
  }

  // Get export statistics
  const { data: stats = {} } = useQuery({
    queryKey: ['/api/admin/export-stats'],
    retry: false,
  });

  // Export mutation
  const exportMutation = useMutation({
    mutationFn: async (options: ExportOptions) => {
      return await apiRequest('POST', '/api/admin/bulk-export', options);
    },
    onSuccess: (data: any) => {
      if (data.downloadUrl) {
        // Create a temporary download link
        const a = document.createElement('a');
        a.href = data.downloadUrl;
        a.download = data.filename;
        a.click();
      } else if (data.csvContent) {
        // Create CSV blob and download
        const blob = new Blob([data.csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = data.filename || `${exportType}-export-${format(new Date(), 'yyyy-MM-dd')}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
      
      toast({
        title: 'Export Complete',
        description: `Successfully exported ${exportType} data`,
      });
    },
    onError: () => {
      toast({
        title: 'Export Failed',
        description: 'Failed to export data. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const handleExport = () => {
    const options: ExportOptions = {
      type: exportType,
      dateRange: dateRange !== 'all' ? dateRange : undefined,
      includeImages,
      includeVariants,
      status: orderStatus !== 'all' ? orderStatus : undefined,
    };

    exportMutation.mutate(options);
  };

  const getExportDescription = () => {
    switch (exportType) {
      case 'products':
        return 'Export all product information including pricing, inventory, and categories';
      case 'orders':
        return 'Export order data including customer information, products, and payment details';
      case 'customers':
        return 'Export customer data including contact information and order history';
      default:
        return '';
    }
  };

  const getEstimatedCount = () => {
    if (!stats) return 'Loading...';
    
    switch (exportType) {
      case 'products':
        return `${(stats as any).productCount || 0} products`;
      case 'orders':
        return `${(stats as any).orderCount || 0} orders`;
      case 'customers':
        return `${(stats as any).customerCount || 0} customers`;
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Bulk Export Data</h1>
          <p className="text-gray-600">Export products, orders, and customer data as CSV files</p>
        </div>

        <div className="grid gap-6">
          {/* Export Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Export Configuration
              </CardTitle>
              <CardDescription>
                Choose what data to export and configure export options
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Export Type */}
              <div className="space-y-2">
                <Label>Export Type</Label>
                <Select value={exportType} onValueChange={(value: ExportType) => setExportType(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="products">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4" />
                        Products
                      </div>
                    </SelectItem>
                    <SelectItem value="orders">
                      <div className="flex items-center gap-2">
                        <ShoppingCart className="h-4 w-4" />
                        Orders
                      </div>
                    </SelectItem>
                    <SelectItem value="customers">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Customers
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-gray-600">{getExportDescription()}</p>
              </div>

              {/* Date Range (for orders and customers) */}
              {(exportType === 'orders' || exportType === 'customers') && (
                <div className="space-y-2">
                  <Label>Date Range</Label>
                  <Select value={dateRange} onValueChange={setDateRange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Time</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="week">This Week</SelectItem>
                      <SelectItem value="month">This Month</SelectItem>
                      <SelectItem value="year">This Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Order Status Filter */}
              {exportType === 'orders' && (
                <div className="space-y-2">
                  <Label>Order Status</Label>
                  <Select value={orderStatus} onValueChange={setOrderStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Orders</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="shipped">Shipped</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Export Options */}
              <div className="space-y-4">
                <Label>Export Options</Label>
                
                {exportType === 'products' && (
                  <>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="include-images"
                        checked={includeImages}
                        onCheckedChange={(checked) => setIncludeImages(checked === true)}
                      />
                      <Label htmlFor="include-images" className="text-sm">
                        Include image URLs
                      </Label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="include-variants"
                        checked={includeVariants}
                        onCheckedChange={(checked) => setIncludeVariants(checked === true)}
                      />
                      <Label htmlFor="include-variants" className="text-sm">
                        Include product variants
                      </Label>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Export Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Export Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-blue-50 p-4 rounded-lg mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-blue-900">Ready to Export</h3>
                    <p className="text-blue-800 text-sm">Estimated records: {getEstimatedCount()}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">CSV</div>
                    <div className="text-sm text-blue-800">Format</div>
                  </div>
                </div>
              </div>

              <Button
                onClick={handleExport}
                disabled={exportMutation.isPending}
                className="w-full sm:w-auto"
                size="lg"
              >
                <Download className="mr-2 h-4 w-4" />
                {exportMutation.isPending ? 'Exporting...' : `Export ${exportType.charAt(0).toUpperCase() + exportType.slice(1)}`}
              </Button>
            </CardContent>
          </Card>

          {/* Export History would go here if needed */}
        </div>
      </div>
    </div>
  );
}