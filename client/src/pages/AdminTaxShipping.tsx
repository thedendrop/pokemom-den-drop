import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { DollarSign, Truck, Settings, Plus, Edit, Trash2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';

interface TaxRate {
  id: string;
  state: string;
  stateName: string;
  rate: string;
  isActive: boolean;
}

interface ShippingRate {
  id: string;
  name: string;
  description: string;
  minOrderValue?: string;
  maxOrderValue?: string;
  rate: string;
  isFlat: boolean;
  isActive: boolean;
}

export default function AdminTaxShipping() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingTax, setEditingTax] = useState<TaxRate | null>(null);
  const [editingShipping, setEditingShipping] = useState<ShippingRate | null>(null);
  const [newTaxState, setNewTaxState] = useState('');
  const [newTaxRate, setNewTaxRate] = useState('');

  // Redirect if not admin
  if (user && (user as any).email !== 'admin@thedendrop.com') {
    window.location.href = '/';
    return null;
  }

  const { data: taxRates = [], isLoading: taxLoading } = useQuery<TaxRate[]>({
    queryKey: ['/api/admin/tax-rates'],
    retry: false,
  });

  const { data: shippingRates = [], isLoading: shippingLoading } = useQuery<ShippingRate[]>({
    queryKey: ['/api/admin/shipping-rates'],
    retry: false,
  });

  const updateTaxRate = useMutation({
    mutationFn: async (taxRate: TaxRate) => {
      return await apiRequest('PUT', `/api/admin/tax-rates/${taxRate.id}`, taxRate);
    },
    onSuccess: () => {
      toast({
        title: 'Tax Rate Updated',
        description: 'Tax rate has been updated successfully',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/tax-rates'] });
      setEditingTax(null);
    },
  });

  const addTaxRate = useMutation({
    mutationFn: async (taxRate: Omit<TaxRate, 'id'>) => {
      return await apiRequest('POST', '/api/admin/tax-rates', taxRate);
    },
    onSuccess: () => {
      toast({
        title: 'Tax Rate Added',
        description: 'New tax rate has been added successfully',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/tax-rates'] });
      setNewTaxState('');
      setNewTaxRate('');
    },
  });

  const updateShippingRate = useMutation({
    mutationFn: async (shippingRate: ShippingRate) => {
      return await apiRequest('PUT', `/api/admin/shipping-rates/${shippingRate.id}`, shippingRate);
    },
    onSuccess: () => {
      toast({
        title: 'Shipping Rate Updated',
        description: 'Shipping rate has been updated successfully',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/shipping-rates'] });
      setEditingShipping(null);
    },
  });

  const toggleTaxStatus = (taxRate: TaxRate) => {
    updateTaxRate.mutate({ ...taxRate, isActive: !taxRate.isActive });
  };

  const toggleShippingStatus = (shippingRate: ShippingRate) => {
    updateShippingRate.mutate({ ...shippingRate, isActive: !shippingRate.isActive });
  };

  const handleAddTaxRate = () => {
    if (!newTaxState || !newTaxRate) {
      toast({
        title: 'Missing Information',
        description: 'Please enter both state and tax rate',
        variant: 'destructive',
      });
      return;
    }

    addTaxRate.mutate({
      state: newTaxState.toUpperCase(),
      stateName: newTaxState,
      rate: newTaxRate,
      isActive: true,
    });
  };

  if (taxLoading || shippingLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Tax & Shipping Settings</h1>
          <p className="text-gray-600">Configure tax rates and shipping options for your store</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Tax Rates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Tax Rates
              </CardTitle>
              <CardDescription>
                Set tax rates for different states and regions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Add New Tax Rate */}
              <div className="mb-6 p-4 border rounded-lg bg-gray-50">
                <h3 className="font-medium mb-3">Add New Tax Rate</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>State</Label>
                    <Select value={newTaxState} onValueChange={setNewTaxState}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select State" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CA">California</SelectItem>
                        <SelectItem value="NY">New York</SelectItem>
                        <SelectItem value="TX">Texas</SelectItem>
                        <SelectItem value="FL">Florida</SelectItem>
                        <SelectItem value="WA">Washington</SelectItem>
                        {/* Add more states as needed */}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Tax Rate (%)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={newTaxRate}
                      onChange={(e) => setNewTaxRate(e.target.value)}
                      placeholder="8.25"
                      autoComplete="off"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleAddTaxRate}
                  className="mt-3"
                  disabled={addTaxRate.isPending}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Tax Rate
                </Button>
              </div>

              {/* Tax Rates Table */}
              {taxRates.length === 0 ? (
                <div className="text-center py-8">
                  <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No tax rates configured</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>State</TableHead>
                      <TableHead>Rate</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {taxRates.map((taxRate) => (
                      <TableRow key={taxRate.id}>
                        <TableCell className="font-medium">
                          {taxRate.stateName} ({taxRate.state})
                        </TableCell>
                        <TableCell>{taxRate.rate}%</TableCell>
                        <TableCell>
                          <Switch
                            checked={taxRate.isActive}
                            onCheckedChange={() => toggleTaxStatus(taxRate)}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingTax(taxRate)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Shipping Rates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Shipping Rates
              </CardTitle>
              <CardDescription>
                Configure shipping options and pricing
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Default Shipping Options */}
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium">Standard Shipping</h3>
                    <Switch defaultChecked />
                  </div>
                  <p className="text-sm text-gray-600 mb-3">5-7 business days</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Base Rate</Label>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                        <Input
                          type="number"
                          step="0.01"
                          defaultValue="5.99"
                          className="flex-1"
                          autoComplete="off"
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Free Shipping Threshold</Label>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                        <Input
                          type="number"
                          step="0.01"
                          defaultValue="75.00"
                          className="flex-1"
                          autoComplete="off"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium">Express Shipping</h3>
                    <Switch defaultChecked />
                  </div>
                  <p className="text-sm text-gray-600 mb-3">2-3 business days</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Base Rate</Label>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                        <Input
                          type="number"
                          step="0.01"
                          defaultValue="12.99"
                          className="flex-1"
                          autoComplete="off"
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Free Shipping Threshold</Label>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                        <Input
                          type="number"
                          step="0.01"
                          defaultValue="150.00"
                          className="flex-1"
                          autoComplete="off"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium">Overnight Shipping</h3>
                    <Switch />
                  </div>
                  <p className="text-sm text-gray-600 mb-3">Next business day</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Base Rate</Label>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                        <Input
                          type="number"
                          step="0.01"
                          defaultValue="24.99"
                          className="flex-1"
                          autoComplete="off"
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Free Shipping Threshold</Label>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                        <Input
                          type="number"
                          step="0.01"
                          defaultValue="300.00"
                          className="flex-1"
                          autoComplete="off"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t">
                <Button className="w-full">
                  <Settings className="h-4 w-4 mr-2" />
                  Save Shipping Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Global Settings */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Global Settings
            </CardTitle>
            <CardDescription>
              Configure global tax and shipping preferences
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-medium">Tax Settings</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Tax Inclusive Pricing</Label>
                    <p className="text-sm text-gray-500">Include tax in displayed prices</p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Calculate Tax on Shipping</Label>
                    <p className="text-sm text-gray-500">Apply tax to shipping costs</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
              
              <div className="space-y-4">
                <h3 className="font-medium">Shipping Settings</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Real-time Shipping Rates</Label>
                    <p className="text-sm text-gray-500">Use carrier API for live rates</p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Local Delivery</Label>
                    <p className="text-sm text-gray-500">Enable local delivery options</p>
                  </div>
                  <Switch />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}