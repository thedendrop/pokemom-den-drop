import { useQuery } from '@tanstack/react-query';
import { useParams } from 'wouter';
import { Product, Category } from '@shared/schema';
import ProductCard from '@/components/ProductCard';
import SEO from '@/components/SEO';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function Products() {
  const params = useParams();
  const categorySlug = params.category;
  
  // Get search query from URL
  const searchParams = new URLSearchParams(window.location.search);
  const searchQuery = searchParams.get('search') || '';

  const { data: categories = [], isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  const { data: allProducts = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ['/api/products'],
  });

  const currentCategory = categories.find(cat => cat.slug === categorySlug);
  
  // Filter products based on category and search
  let products = allProducts;
  
  // Filter by category if specified
  if (categorySlug && currentCategory) {
    products = products.filter(product => product.categoryId === currentCategory.id);
  }
  
  // Filter by search query if provided
  if (searchQuery) {
    const searchTerm = searchQuery.toLowerCase().trim();
    products = products.filter(product => 
      product.name.toLowerCase().includes(searchTerm) ||
      (product.description && product.description.toLowerCase().includes(searchTerm)) ||
      (product.tags && Array.isArray(product.tags) && product.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
    );
  }
  
  // Update page title based on search or category
  let pageTitle = 'All Products';
  let pageDescription = 'Discover our complete collection of Pokémom products';
  
  if (searchQuery) {
    pageTitle = `Search Results for "${searchQuery}"`;
    pageDescription = `Search results for "${searchQuery}" - Find your perfect Pokémon mystery boxes and accessories`;
  } else if (currentCategory) {
    pageTitle = currentCategory.slug === 'stationery' ? 'Pokémom Stationery' : currentCategory.name;
    pageDescription = currentCategory.description || `Browse our ${currentCategory.name} collection`;
  }

  if (categoriesLoading || productsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-16">
        <SEO 
          title="Products"
          description="Browse our complete collection of Pokémon mystery boxes, accessories, and collectibles"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center py-32">
            <LoadingSpinner size="lg" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-16">
      <SEO 
        title={pageTitle}
        description={`${pageDescription} - Premium Pokémon products for young trainers`}
        keywords={`${pageTitle.toLowerCase()}, pokemon ${categorySlug || 'products'}, pokemon merchandise, kids toys`}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="font-poppins font-bold text-2xl sm:text-4xl md:text-5xl text-gray-900 mb-4">
            {pageTitle}
          </h1>
        </div>

        {/* Search Results Info */}
        {searchQuery && (
          <div className="mb-8 p-4 bg-white rounded-xl shadow-sm border border-gray-200">
            <p className="text-gray-600">
              {products.length > 0 
                ? `Found ${products.length} result${products.length === 1 ? '' : 's'} for "${searchQuery}"`
                : `No products found for "${searchQuery}". Try a different search term.`
              }
            </p>
          </div>
        )}

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-4 mb-8 sm:mb-12 px-2">
          <Button
            variant={!categorySlug ? "default" : "outline"}
            className={`mobile-touch-target rounded-full px-4 sm:px-6 py-2 font-semibold transition-colors text-sm sm:text-base ${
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
              className={`mobile-touch-target rounded-full px-4 sm:px-6 py-2 font-semibold transition-colors text-sm sm:text-base ${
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-8">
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
