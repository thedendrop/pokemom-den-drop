import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Package, AlertCircle, TrendingUp, TrendingDown, Save, Search, Edit2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ProductStock {
  id: string;
  name: string;
  sku: string | null;
  stockQuantity: number | null;
  lowStockThreshold: number | null;
  cost: number | string | null;
  price: number | string;
  inventoryValue: number | string;
  status: string;
  inStock: boolean;
}

interface InventoryReport {
  products: ProductStock[];
  summary: {
    totalProducts: number;
    totalValue: number | string;
    outOfStock: number;
    lowStock: number;
  };
}

interface StockUpdate {
  productId: string;
  stockQuantity: number;
}

export default function AdminInventory() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [editingStocks, setEditingStocks] = useState<{ [key: string]: string }>({});
  const [pendingUpdates, setPendingUpdates] = useState<StockUpdate[]>([]);

  // Fetch inventory data
  const { data: inventoryData, isLoading } = useQuery<InventoryReport>({
    queryKey: ["/api/admin/inventory"],
  });

  // Update stock mutation
  const updateStockMutation = useMutation({
    mutationFn: async (updates: StockUpdate[]) => {
      const response = await fetch("/api/admin/inventory/bulk-update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
        credentials: "include"
      });
      if (!response.ok) throw new Error("Failed to update stock");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Stock quantities updated successfully",
      });
      setPendingUpdates([]);
      setEditingStocks({});
      queryClient.invalidateQueries({ queryKey: ["/api/admin/inventory"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update stock quantities",
        variant: "destructive",
      });
    },
  });

  const filteredProducts = inventoryData?.products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (product.sku && product.sku.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

  const handleStockEdit = (productId: string, currentStock: number | null) => {
    setEditingStocks(prev => ({
      ...prev,
      [productId]: (currentStock || 0).toString()
    }));
  };

  const handleStockChange = (productId: string, value: string) => {
    setEditingStocks(prev => ({
      ...prev,
      [productId]: value
    }));

    const numericValue = parseInt(value);
    if (!isNaN(numericValue) && numericValue >= 0) {
      setPendingUpdates(prev => {
        const filtered = prev.filter(u => u.productId !== productId);
        return [...filtered, { productId, stockQuantity: numericValue }];
      });
    }
  };

  const handleStockSave = (productId: string) => {
    const value = editingStocks[productId];
    const numericValue = parseInt(value);
    
    if (isNaN(numericValue) || numericValue < 0) {
      toast({
        title: "Invalid Value",
        description: "Please enter a valid stock quantity (0 or greater)",
        variant: "destructive",
      });
      return;
    }

    setEditingStocks(prev => {
      const updated = { ...prev };
      delete updated[productId];
      return updated;
    });
  };

  const handleBulkSave = () => {
    if (pendingUpdates.length === 0) return;
    updateStockMutation.mutate(pendingUpdates);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Out of Stock':
        return <Badge variant="destructive">Out of Stock</Badge>;
      case 'Low Stock':
        return <Badge variant="secondary" className="bg-orange-100 text-orange-800">Low Stock</Badge>;
      case 'In Stock':
        return <Badge variant="secondary" className="bg-green-100 text-green-800">In Stock</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-6"></div>
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Inventory Management</h1>
        <p className="text-gray-600 mt-2">Monitor and update your product stock levels</p>
      </div>

      {/* Summary Cards */}
      {inventoryData && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{inventoryData.summary.totalProducts}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${Number(inventoryData.summary.totalValue || 0).toFixed(2)}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
              <AlertCircle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{inventoryData.summary.lowStock}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{inventoryData.summary.outOfStock}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search products or SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            autoComplete="search"
          />
        </div>
        
        {pendingUpdates.length > 0 && (
          <div className="flex items-center gap-2">
            <Alert className="py-2 px-3">
              <AlertDescription className="text-sm">
                {pendingUpdates.length} pending updates
              </AlertDescription>
            </Alert>
            <Button 
              onClick={handleBulkSave}
              disabled={updateStockMutation.isPending}
              className="flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              Save All Changes
            </Button>
          </div>
        )}
      </div>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle>Product Inventory</CardTitle>
          <CardDescription>
            Click the edit button to modify stock quantities. Changes will be highlighted until saved.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Stock Quantity</TableHead>
                  <TableHead>Low Stock Threshold</TableHead>
                  <TableHead>Unit Value</TableHead>
                  <TableHead>Total Value</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => {
                  const isEditing = editingStocks[product.id] !== undefined;
                  const hasPendingUpdate = pendingUpdates.some(u => u.productId === product.id);
                  
                  return (
                    <TableRow key={product.id} className={hasPendingUpdate ? "bg-blue-50" : ""}>
                      <TableCell className="font-medium">
                        <div className="max-w-xs truncate" title={product.name}>
                          {product.name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">
                          {product.sku || 'N/A'}
                        </code>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(product.status)}
                      </TableCell>
                      <TableCell>
                        {isEditing ? (
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              min="0"
                              value={editingStocks[product.id]}
                              onChange={(e) => handleStockChange(product.id, e.target.value)}
                              className="w-20"
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  handleStockSave(product.id);
                                }
                              }}
                              autoFocus
                            />
                            <Button
                              size="sm"
                              onClick={() => handleStockSave(product.id)}
                              className="h-8 w-8 p-0"
                            >
                              <Save className="h-3 w-3" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="font-mono">
                              {product.stockQuantity ?? 'N/A'}
                            </span>
                            {hasPendingUpdate && (
                              <Badge variant="outline" className="text-xs">
                                Pending
                              </Badge>
                            )}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="font-mono">
                          {product.lowStockThreshold ?? 'N/A'}
                        </span>
                      </TableCell>
                      <TableCell>
                        ${Number(product.cost || product.price || 0).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <span className="font-mono">
                          ${Number(product.inventoryValue || 0).toFixed(2)}
                        </span>
                      </TableCell>
                      <TableCell>
                        {!isEditing && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleStockEdit(product.id, product.stockQuantity)}
                            className="h-8 w-8 p-0"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              {searchTerm ? "No products match your search" : "No products found"}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}