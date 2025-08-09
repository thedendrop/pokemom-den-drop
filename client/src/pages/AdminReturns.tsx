import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { RotateCcw, Package, DollarSign, Search, Filter, Eye, CheckCircle, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { format } from 'date-fns';

interface ReturnRequest {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  productName: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'refunded';
  refundAmount: string;
  requestDate: string;
  notes?: string;
}

export default function AdminReturns() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedReturn, setSelectedReturn] = useState<ReturnRequest | null>(null);
  const [adminNotes, setAdminNotes] = useState('');

  // Redirect if not admin
  if (user && (user as any).email !== 'admin@thedendrop.com') {
    window.location.href = '/';
    return null;
  }

  const { data: returns = [], isLoading } = useQuery<ReturnRequest[]>({
    queryKey: ['/api/admin/returns'],
    retry: false,
  });

  const updateReturnStatus = useMutation({
    mutationFn: async ({ returnId, status, notes }: { returnId: string; status: string; notes?: string }) => {
      return await apiRequest('PUT', `/api/admin/returns/${returnId}/status`, { status, notes });
    },
    onSuccess: () => {
      toast({
        title: 'Return Updated',
        description: 'Return status has been updated successfully',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/returns'] });
      setSelectedReturn(null);
      setAdminNotes('');
    },
  });

  const processRefund = useMutation({
    mutationFn: async (returnId: string) => {
      return await apiRequest('POST', `/api/admin/returns/${returnId}/refund`, {});
    },
    onSuccess: () => {
      toast({
        title: 'Refund Processed',
        description: 'Refund has been processed successfully',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/returns'] });
    },
  });

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string; label: string }> = {
      pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pending Review' },
      approved: { color: 'bg-green-100 text-green-800', label: 'Approved' },
      rejected: { color: 'bg-red-100 text-red-800', label: 'Rejected' },
      refunded: { color: 'bg-blue-100 text-blue-800', label: 'Refunded' },
    };

    const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-800', label: status };
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  const filteredReturns = returns.filter(returnReq => {
    const matchesSearch = 
      returnReq.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      returnReq.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      returnReq.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      returnReq.productName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || returnReq.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: returns.length,
    pending: returns.filter(r => r.status === 'pending').length,
    approved: returns.filter(r => r.status === 'approved').length,
    refunded: returns.filter(r => r.status === 'refunded').length,
    totalRefunds: returns
      .filter(r => r.status === 'refunded')
      .reduce((sum, r) => sum + parseFloat(r.refundAmount), 0),
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Returns & Refunds</h1>
          <p className="text-gray-600">Manage product returns and process refunds</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <RotateCcw className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Returns</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Package className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Approved</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.approved}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <DollarSign className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Refunded</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.refunded}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <DollarSign className="h-8 w-8 text-red-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Refunds</p>
                  <p className="text-2xl font-bold text-gray-900">${stats.totalRefunds.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search returns..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    autoComplete="off"
                  />
                </div>
              </div>
              <div className="sm:w-48">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Returns</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Returns Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5" />
              Returns ({filteredReturns.length})
            </CardTitle>
            <CardDescription>
              Review and manage product return requests
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredReturns.length === 0 ? (
              <div className="text-center py-12">
                <RotateCcw className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No returns found</p>
                <p className="text-gray-400">Return requests will appear here when customers request returns</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order #</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Refund Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Request Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredReturns.map((returnReq) => (
                      <TableRow key={returnReq.id}>
                        <TableCell className="font-medium">
                          {returnReq.orderNumber}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{returnReq.customerName}</div>
                            <div className="text-sm text-gray-500">{returnReq.customerEmail}</div>
                          </div>
                        </TableCell>
                        <TableCell>{returnReq.productName}</TableCell>
                        <TableCell>
                          <div className="max-w-xs truncate" title={returnReq.reason}>
                            {returnReq.reason}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          ${returnReq.refundAmount}
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(returnReq.status)}
                        </TableCell>
                        <TableCell>
                          {format(new Date(returnReq.requestDate), 'MMM d, yyyy')}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedReturn(returnReq)}
                            >
                              <Eye className="h-4 w-4" />
                              Review
                            </Button>
                            {returnReq.status === 'approved' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => processRefund.mutate(returnReq.id)}
                                disabled={processRefund.isPending}
                              >
                                Process Refund
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Return Detail Modal */}
        {selectedReturn && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-2xl">
              <CardHeader>
                <CardTitle>Return Request Details</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  className="absolute top-4 right-4"
                  onClick={() => setSelectedReturn(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Order Number</label>
                    <p className="text-sm text-gray-600">{selectedReturn.orderNumber}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Customer</label>
                    <p className="text-sm text-gray-600">{selectedReturn.customerName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Product</label>
                    <p className="text-sm text-gray-600">{selectedReturn.productName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Refund Amount</label>
                    <p className="text-sm text-gray-600">${selectedReturn.refundAmount}</p>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Reason for Return</label>
                  <p className="text-sm text-gray-600 mt-1">{selectedReturn.reason}</p>
                </div>

                <div>
                  <label className="text-sm font-medium">Admin Notes</label>
                  <Textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Add notes about this return..."
                    className="mt-1"
                  />
                </div>

                {selectedReturn.status === 'pending' && (
                  <div className="flex gap-2 pt-4">
                    <Button
                      onClick={() =>
                        updateReturnStatus.mutate({
                          returnId: selectedReturn.id,
                          status: 'approved',
                          notes: adminNotes,
                        })
                      }
                      disabled={updateReturnStatus.isPending}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Approve Return
                    </Button>
                    <Button
                      onClick={() =>
                        updateReturnStatus.mutate({
                          returnId: selectedReturn.id,
                          status: 'rejected',
                          notes: adminNotes,
                        })
                      }
                      disabled={updateReturnStatus.isPending}
                      variant="destructive"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Reject Return
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}