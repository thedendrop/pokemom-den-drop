import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Product } from '@shared/schema';
import ProductCard from './ProductCard';

export default function RecentlyViewed() {
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);

  useEffect(() => {
    const viewed = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
    setRecentlyViewedIds(viewed.slice(0, 4)); // Show last 4 items
  }, []);

  const { data: allProducts = [] } = useQuery<Product[]>({
    queryKey: ['/api/products'],
    enabled: recentlyViewedIds.length > 0,
  });

  const recentlyViewedProducts = allProducts.filter(product => 
    recentlyViewedIds.includes(product.id)
  ).slice(0, 4);

  if (recentlyViewedProducts.length === 0) return null;

  return (
    <div className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="font-poppins font-bold text-3xl text-gray-900 mb-4">
            Recently Viewed
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Take another look at these items you've checked out
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recentlyViewedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}

// Helper function to add product to recently viewed
export function addToRecentlyViewed(productId: string) {
  const viewed = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
  const filteredViewed = viewed.filter((id: string) => id !== productId);
  const newViewed = [productId, ...filteredViewed].slice(0, 10); // Keep last 10
  localStorage.setItem('recentlyViewed', JSON.stringify(newViewed));
}