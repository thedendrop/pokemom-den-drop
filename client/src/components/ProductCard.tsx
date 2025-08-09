import { Link } from 'wouter';
import { Product } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Heart, Star, Eye } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import WishlistButton from './WishlistButton';
import QuickView from './QuickView';
import { addToRecentlyViewed } from './RecentlyViewed';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, isAddingToCart } = useCart();

  const getBadgeInfo = () => {
    if (product.isBestseller) return { text: 'BESTSELLER', color: 'bg-pokemom-amber' };
    if (product.isNew) return { text: 'NEW', color: 'bg-pokemom-emerald' };
    if (product.originalPrice) return { text: 'SALE', color: 'bg-red-500' };
    return null;
  };

  const badgeInfo = getBadgeInfo();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product.id);
    // Track recently viewed when adding to cart
    addToRecentlyViewed(product.id);
  };

  const handleProductClick = () => {
    // Track recently viewed when clicking product
    addToRecentlyViewed(product.id);
  };

  return (
    <Card className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden group">
      <div className="relative">
        <Link href={`/product/${product.slug}`} onClick={handleProductClick}>
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-48 sm:h-64 object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=400&fit=crop&crop=center';
            }}
          />
        </Link>
        {badgeInfo && (
          <Badge className={`absolute top-4 left-4 ${badgeInfo.color} text-white px-3 py-1 rounded-full text-sm font-bold`}>
            {badgeInfo.text}
          </Badge>
        )}
        <div className="absolute top-4 right-4 flex gap-2">
          <div className="bg-white/90 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <QuickView product={product}>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <Eye className="h-4 w-4 text-gray-600" />
              </Button>
            </QuickView>
          </div>
        </div>
      </div>

      <CardContent className="p-4 sm:p-6">
        <Link href={`/product/${product.slug}`}>
          <h4 className="font-poppins font-bold text-base sm:text-lg text-gray-900 mb-2 hover:text-pokemom-purple transition-colors line-clamp-2">
            {product.name}
          </h4>
        </Link>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-xl sm:text-2xl font-bold text-pokemom-purple">
              ${product.price}
            </span>
            {product.originalPrice && (
              <span className="text-sm text-gray-400 line-through">
                ${product.originalPrice}
              </span>
            )}
          </div>
          {product.rating && parseFloat(product.rating) > 0 && (
            <div className="flex items-center space-x-1">
              <Star className="h-4 w-4 text-yellow-400 fill-current" />
              <span className="text-sm text-gray-600">
                {product.rating} ({product.reviewCount})
              </span>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4 sm:p-6 pt-0">
        <Button
          onClick={handleAddToCart}
          disabled={isAddingToCart || !product.inStock}
          className="mobile-touch-target w-full bg-gradient-to-r from-pokemom-purple to-pokemom-pink text-white py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-sm sm:text-base"
        >
          {!product.inStock ? 'Out of Stock' : 'Add to Cart'}
        </Button>
      </CardFooter>
    </Card>
  );
}
