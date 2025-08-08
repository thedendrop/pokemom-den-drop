import { useQuery } from '@tanstack/react-query';
import { useParams } from 'wouter';
import { Product, Category } from '@shared/schema';
import ProductCard from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function Products() {
  const params = useParams();
  const categorySlug = params.category;

  const { data: categories = [], isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  const { data: products = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: categorySlug ? ['/api/products', { category: categorySlug }] : ['/api/products'],
  });

  const currentCategory = categories.find(cat => cat.slug === categorySlug);
  const pageTitle = currentCategory?.name || 'All Products';
  const pageDescription = currentCategory?.description || 'Discover our complete collection of Pokémom products';

  if (categoriesLoading || productsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Skeleton className="h-12 w-64 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-96 w-full rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="font-poppins font-bold text-4xl md:text-5xl text-gray-900 mb-4">
            {pageTitle}
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {pageDescription}
          </p>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          <Button
            variant={!categorySlug ? "default" : "outline"}
            className={`rounded-full px-6 py-2 font-semibold transition-colors ${
              !categorySlug 
                ? "bg-pokemom-purple text-white hover:bg-purple-700" 
                : "border-pokemom-purple text-pokemom-purple hover:bg-pokemom-purple hover:text-white"
            }`}
            onClick={() => window.location.href = '/products'}
          >
            All Products
          </Button>
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={categorySlug === category.slug ? "default" : "outline"}
              className={`rounded-full px-6 py-2 font-semibold transition-colors ${
                categorySlug === category.slug 
                  ? "bg-pokemom-purple text-white hover:bg-purple-700" 
                  : "border-pokemom-purple text-pokemom-purple hover:bg-pokemom-purple hover:text-white"
              }`}
              onClick={() => window.location.href = `/products/${category.slug}`}
            >
              {category.name}
            </Button>
          ))}
        </div>

        {/* Products Grid */}
        {products.length === 0 ? (
          <div className="text-center py-16">
            <h3 className="font-poppins font-bold text-2xl text-gray-900 mb-4">
              No products found
            </h3>
            <p className="text-gray-600 mb-8">
              We couldn't find any products in this category. Try browsing our other collections!
            </p>
            <Button
              className="bg-pokemom-purple text-white hover:bg-purple-700"
              onClick={() => window.location.href = '/products'}
            >
              View All Products
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Load More Button */}
        {products.length > 0 && (
          <div className="text-center mt-12">
            <Button
              variant="outline"
              size="lg"
              className="border-pokemom-purple text-pokemom-purple hover:bg-pokemom-purple hover:text-white px-8 py-3 rounded-full font-semibold"
            >
              Load More Products
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
