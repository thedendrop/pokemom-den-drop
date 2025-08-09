import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'wouter';
import { ProductWithCategory } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useCart } from '@/contexts/CartContext';
import { Star, Heart, Share2, ArrowLeft, Plus, Minus, ShoppingCart } from 'lucide-react';
import { useState } from 'react';

export default function ProductDetail() {
  const params = useParams();
  const slug = params.slug;
  const [quantity, setQuantity] = useState(1);
  const { addToCart, isAddingToCart } = useCart();

  const { data: product, isLoading, error } = useQuery<ProductWithCategory>({
    queryKey: ['/api/products', slug],
  });

  const handleAddToCart = () => {
    if (product) {
      addToCart(product.id, quantity);
    }
  };

  const getBadgeInfo = () => {
    if (!product) return null;
    if (product.isBestseller) return { text: 'BESTSELLER', color: 'bg-pokemom-amber' };
    if (product.isNew) return { text: 'NEW', color: 'bg-pokemom-emerald' };
    if (product.originalPrice) return { text: 'SALE', color: 'bg-red-500' };
    return null;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            <Skeleton className="h-96 w-full rounded-2xl" />
            <div className="space-y-6">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-poppins font-bold text-2xl text-gray-900 mb-4">
            Product Not Found
          </h1>
          <p className="text-gray-600 mb-8">
            We couldn't find the product you're looking for.
          </p>
          <Link href="/products">
            <Button className="bg-pokemom-purple text-white hover:bg-purple-700">
              Back to Products
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const badgeInfo = getBadgeInfo();

  return (
    <div className="min-h-screen bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 mb-8">
          <Link href="/" className="text-gray-500 hover:text-pokemom-purple">
            Home
          </Link>
          <span className="text-gray-400">/</span>
          {product.category && (
            <>
              <Link 
                href={`/products/${product.category.slug}`} 
                className="text-gray-500 hover:text-pokemom-purple"
              >
                {product.category.name}
              </Link>
              <span className="text-gray-400">/</span>
            </>
          )}
          <span className="text-gray-900 font-medium">{product.name}</span>
        </div>

        {/* Back Button */}
        <Link href="/products">
          <Button variant="outline" className="mb-8">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Button>
        </Link>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Product Image */}
          <div className="relative">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-96 lg:h-[500px] object-cover rounded-2xl shadow-lg"
            />
            {badgeInfo && (
              <Badge className={`absolute top-6 left-6 ${badgeInfo.color} text-white px-4 py-2 rounded-full text-sm font-bold`}>
                {badgeInfo.text}
              </Badge>
            )}
          </div>

          {/* Product Info */}
          <div>
            <h1 className="font-poppins font-bold text-3xl md:text-4xl text-gray-900 mb-4">
              {product.name}
            </h1>

            {/* Rating */}
            {product.rating && parseFloat(product.rating) > 0 && (
              <div className="flex items-center space-x-2 mb-6">
                <div className="flex items-center">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star 
                      key={i} 
                      className={`h-5 w-5 ${
                        i < Math.floor(parseFloat(product.rating || '0')) 
                          ? 'text-yellow-400 fill-current' 
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600">
                  {product.rating} ({product.reviewCount} reviews)
                </span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-center space-x-3 mb-6">
              <span className="text-3xl font-bold text-pokemom-purple">
                ${product.price}
              </span>
              {product.originalPrice && (
                <span className="text-xl text-gray-400 line-through">
                  ${product.originalPrice}
                </span>
              )}
            </div>

            {/* Stock Status */}
            <div className="mb-6 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">Availability:</span>
                {product.inStock ? (
                  <div className="flex items-center gap-2">
                    <span className="text-green-600 font-semibold">In Stock</span>
                    {product.trackInventory && product.stockQuantity !== null && (
                      <Badge variant="secondary" className="text-xs">
                        {product.stockQuantity} available
                      </Badge>
                    )}
                  </div>
                ) : (
                  <span className="text-red-600 font-semibold">Out of Stock</span>
                )}
              </div>
              {product.trackInventory && product.stockQuantity !== null && product.stockQuantity <= 5 && product.stockQuantity > 0 && (
                <p className="text-xs text-orange-600 mt-2">
                  ⚡ Only {product.stockQuantity} left - order soon!
                </p>
              )}
            </div>


            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {product.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="px-3 py-1">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Quantity Selector */}
            <div className="flex items-center space-x-4 mb-8">
              <span className="font-semibold text-gray-900">Quantity:</span>
              <div className="flex items-center border border-gray-300 rounded-lg">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="px-4 py-2 font-semibold">{quantity}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Button
                onClick={handleAddToCart}
                disabled={isAddingToCart || !product.inStock}
                size="lg"
                className="flex-1 bg-gradient-to-r from-pokemom-purple to-pokemom-pink text-white py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-200"
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                {!product.inStock ? 'Out of Stock' : isAddingToCart ? 'Adding...' : 'Add to Cart'}
              </Button>
              
              <div className="flex gap-2">
                <Button variant="outline" size="lg" className="p-3">
                  <Heart className="h-5 w-5" />
                </Button>
                <Button variant="outline" size="lg" className="p-3">
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Product Features */}
            <Card>
              <CardContent className="p-6">
                {product.slug === 'gift-wrapped-special' ? (
                  <>
                    <h3 className="font-poppins font-bold text-lg mb-4">Want to make it extra magical?</h3>
                    <p className="text-gray-700 mb-4">
                      Select this add-on and we'll wrap your box with love and include a handwritten note from you to your recipient. 🎀
                    </p>
                    <div className="mt-4 p-4 bg-purple-50 rounded-lg">
                      <p className="text-sm text-purple-700 font-medium">
                        ✨ Premium Pokémom-themed wrapping paper<br/>
                        💌 Personalized handwritten message<br/>
                        🎁 Extra special presentation<br/>
                        💜 Made with love and care
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <h3 className="font-poppins font-bold text-lg mb-4">What's Included</h3>
                    <ul className="space-y-2 text-gray-600">
                      <li>✨ Carefully curated surprise items</li>
                      <li>📦 Beautiful packaging perfect for gifting</li>
                      <li>🎯 Age-appropriate content (Ages 5-10)</li>
                      <li>💝 Mystery element for maximum excitement</li>
                      <li>🚚 Fast and secure shipping</li>
                    </ul>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
