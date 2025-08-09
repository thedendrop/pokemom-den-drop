import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Package, Plus, Search, Filter, Edit, Trash2, Eye, DollarSign, Star, Copy, ExternalLink } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import ProductEditModal from '@/components/ProductEditModal';
import FloatingPokemon from '@/components/FloatingPokemon';

interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: string;
  originalPrice?: string;
  cost?: string;
  sku?: string;
  stockQuantity: number;
  lowStockThreshold?: number;
  inStock: boolean;
  isActive: boolean;
  isFeatured: boolean;
  isNew: boolean;
  isBestseller: boolean;
  categoryId?: string;
  imageUrl?: string;
  images?: string[];
  tags?: string[];
  weight?: string;
  metaTitle?: string;
  metaDescription?: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function AdminProducts() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);

  // Redirect if not admin
  if (user && (user as any).email !== 'admin@thedendrop.com') {
    window.location.href = '/';
    return null;
  }

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products'],
    retry: false,
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    retry: false,
  });

  const toggleProductStatus = useMutation({
    mutationFn: async ({ productId, isActive }: { productId: string; isActive: boolean }) => {
      return await apiRequest('PUT', `/api/admin/products/${productId}`, { isActive });
    },
    onSuccess: () => {
      toast({
        title: 'Product Updated',
        description: 'Product status has been updated successfully',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
    },
  });

  const deleteProduct = useMutation({
    mutationFn: async (productId: string) => {
      if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
        throw new Error('Cancelled');
      }
      return await apiRequest('DELETE', `/api/admin/products/${productId}`);
    },
    onSuccess: () => {
      toast({
        title: 'Product Deleted',
        description: 'Product has been deleted successfully',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
    },
    onError: (error: any) => {
      if (error.message !== 'Cancelled') {
        toast({
          title: 'Error',
          description: 'Failed to delete product',
          variant: 'destructive',
        });
      }
    },
  });

  const bulkUpdateMutation = useMutation({
    mutationFn: async (action: { type: string; productIds: string[]; data?: any }) => {
      return await apiRequest('POST', '/api/admin/products/bulk', action);
    },
    onSuccess: () => {
      toast({
        title: 'Bulk Update Complete',
        description: 'Selected products have been updated successfully',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setSelectedProducts([]);
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to update selected products',
        variant: 'destructive',
      });
    },
  });

  const duplicateProduct = useMutation({
    mutationFn: async (product: Product) => {
      const duplicatedData = {
        ...product,
        name: `${product.name} (Copy)`,
        slug: `${product.slug}-copy-${Date.now()}`,
        sku: product.sku ? `${product.sku}-COPY` : undefined,
      };
      delete (duplicatedData as any).id;
      return await apiRequest('POST', '/api/admin/products', duplicatedData);
    },
    onSuccess: () => {
      toast({
        title: 'Product Duplicated',
        description: 'Product has been duplicated successfully',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to duplicate product',
        variant: 'destructive',
      });
    },
  });

  const getStockBadge = (product: Product) => {
    if (!product.inStock || product.stockQuantity === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    }
    const threshold = product.lowStockThreshold || 5;
    if (product.stockQuantity <= threshold) {
      return <Badge variant="secondary">Low Stock ({product.stockQuantity})</Badge>;
    }
    return <Badge variant="default">In Stock ({product.stockQuantity})</Badge>;
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setShowEditModal(true);
  };

  const handleCreateProduct = () => {
    setEditingProduct(null);
    setShowEditModal(true);
  };

  const handleBulkAction = (action: string) => {
    if (selectedProducts.length === 0) {
      toast({
        title: 'No Products Selected',
        description: 'Please select products to perform bulk actions',
        variant: 'destructive',
      });
      return;
    }

    switch (action) {
      case 'activate':
        bulkUpdateMutation.mutate({ type: 'activate', productIds: selectedProducts });
        break;
      case 'deactivate':
        bulkUpdateMutation.mutate({ type: 'deactivate', productIds: selectedProducts });
        break;
      case 'feature':
        bulkUpdateMutation.mutate({ type: 'feature', productIds: selectedProducts });
        break;
      case 'unfeature':
        bulkUpdateMutation.mutate({ type: 'unfeature', productIds: selectedProducts });
        break;
    }
  };

  const toggleProductSelection = (productId: string) => {
    setSelectedProducts(prev => 
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const selectAllProducts = () => {
    if (selectedProducts.length === filteredProducts.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(filteredProducts.map(p => p.id));
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.slug.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || product.categoryId === categoryFilter;
    
    const matchesStatus = 
      statusFilter === 'all' ||
      (statusFilter === 'active' && product.isActive) ||
      (statusFilter === 'inactive' && !product.isActive) ||
      (statusFilter === 'featured' && product.isFeatured) ||
      (statusFilter === 'out-of-stock' && (!product.inStock || product.stockQuantity === 0));
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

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
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Product Management</h1>
            <p className="text-gray-600">Manage your product catalog and inventory</p>
          </div>
          <Button onClick={handleCreateProduct} className="flex items-center gap-2 bg-pokemom-purple hover:bg-purple-700">
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    autoComplete="off"
                  />
                </div>
              </div>
              <div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Products</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="featured">Featured</SelectItem>
                    <SelectItem value="out-of-stock">Out of Stock</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bulk Actions */}
        {selectedProducts.length > 0 && (
          <Card className="mb-6 border-pokemom-purple">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="font-medium text-pokemom-purple">
                    {selectedProducts.length} product{selectedProducts.length !== 1 ? 's' : ''} selected
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleBulkAction('activate')}
                      disabled={bulkUpdateMutation.isPending}
                    >
                      Activate Selected
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleBulkAction('deactivate')}
                      disabled={bulkUpdateMutation.isPending}
                    >
                      Deactivate Selected
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleBulkAction('feature')}
                      disabled={bulkUpdateMutation.isPending}
                    >
                      <Star className="h-4 w-4 mr-2" />
                      Feature Selected
                    </Button>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedProducts([])}
                >
                  Clear Selection
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Products Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Products ({filteredProducts.length})
            </CardTitle>
            <CardDescription>
              Manage your product catalog, pricing, and inventory
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No products found</p>
                <p className="text-gray-400">Add products to your catalog to get started</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <input
                          type="checkbox"
                          checked={selectedProducts.length === filteredProducts.length && filteredProducts.length > 0}
                          onChange={selectAllProducts}
                          className="rounded border-gray-300"
                        />
                      </TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.map((product) => (
                      <TableRow key={product.id} className={selectedProducts.includes(product.id) ? 'bg-pokemom-purple bg-opacity-5' : ''}>
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={selectedProducts.includes(product.id)}
                            onChange={() => toggleProductSelection(product.id)}
                            className="rounded border-gray-300"
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            {product.imageUrl && (
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="w-10 h-10 rounded object-cover"
                              />
                            )}
                            <div>
                              <div className="font-medium">{product.name}</div>
                              <div className="text-sm text-gray-500">{product.slug}</div>
                              {product.sku && (
                                <div className="text-xs text-gray-400">SKU: {product.sku}</div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4" />
                            <span className="font-medium">{product.price}</span>
                            {product.originalPrice && (
                              <span className="text-sm text-gray-500 line-through ml-2">
                                ${product.originalPrice}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStockBadge(product)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Badge variant={product.isActive ? 'default' : 'secondary'}>
                              {product.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                            {product.isFeatured && (
                              <Badge variant="outline" className="border-pokemom-purple text-pokemom-purple">
                                <Star className="h-3 w-3 mr-1" />
                                Featured
                              </Badge>
                            )}
                            {product.isNew && (
                              <Badge variant="outline" className="border-green-500 text-green-700">
                                New
                              </Badge>
                            )}
                            {product.isBestseller && (
                              <Badge variant="outline" className="border-amber-500 text-amber-700">
                                Bestseller
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => window.open(`/products/${product.slug}`, '_blank')}
                              title="View Product"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleEditProduct(product)}
                              title="Edit Product"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => duplicateProduct.mutate(product)}
                              title="Duplicate Product"
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                toggleProductStatus.mutate({
                                  productId: product.id,
                                  isActive: !product.isActive,
                                })
                              }
                              title={product.isActive ? 'Deactivate' : 'Activate'}
                            >
                              {product.isActive ? 'Deactivate' : 'Activate'}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => deleteProduct.mutate(product.id)}
                              className="text-red-600 hover:text-red-700"
                              title="Delete Product"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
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

        {/* Product Edit Modal */}
        <ProductEditModal
          product={editingProduct}
          categories={categories}
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setEditingProduct(null);
          }}
        />
      </div>

      {/* Cute floating Pokemon characters */}
      <FloatingPokemon character="pikachu" position="top-right" size="small" delay={2000} />
      <FloatingPokemon character="eevee" position="bottom-right" size="small" delay={4000} />
    </div>
  );
}