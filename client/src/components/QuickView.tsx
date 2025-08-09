import { useState } from 'react';
import { Product } from '@shared/schema';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/hooks/use-toast';
import WishlistButton from './WishlistButton';

import _20250806_193834__1_ from "@assets/20250806_193834 (1).jpg";

interface QuickViewProps {
  product: Product;
  children: React.ReactNode;
}

// Helper functions for image handling
const getProductImages = (product: Product): string[] => {
  const images: string[] = [];
  
  // Add main image if available
  if (product.imageUrl) {
    images.push(product.imageUrl);
  }
  
  // Add additional images if available (from Shopify data)
  if (product.images && Array.isArray(product.images)) {
    product.images.forEach(img => {
      if (typeof img === 'string' && !images.includes(img)) {
        images.push(img);
      }
    });
  }
  
  // Fallback to Pokemon-themed placeholder if no images
  if (images.length === 0) {
    images.push('https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=400&fit=crop&crop=center');
  }
  
  return images;
};

const getProductImage = (product: Product, index: number = 0): string => {
  const images = getProductImages(product);
  return images[index] || images[0] || 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=400&fit=crop&crop=center';
};

export default function QuickView({ product, children }: QuickViewProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleAddToCart = async () => {
    await addToCart(product.id, 1);
    toast({
      title: "Added to Cart!",
      description: `${product.name} has been added to your cart`,
    });
    setIsOpen(false);
  };

  const discountPercentage = product.originalPrice 
    ? Math.round(((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100)
    : 0;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900">
            {product.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-100">
              <img
                src={getProductImage(product, selectedImageIndex)}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=400&fit=crop&crop=center';
                }}
              />
              {discountPercentage > 0 && (
                <Badge className="absolute top-4 left-4 bg-red-500 text-white font-bold">
                  -{discountPercentage}%
                </Badge>
              )}
            </div>
            
            {/* Image Thumbnails */}
            {getProductImages(product).length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {getProductImages(product).map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImageIndex === index 
                        ? 'border-pokemom-purple' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=100&h=100&fit=crop&crop=center';
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            {/* Pricing */}
            <div className="flex items-center gap-3">
              <span className="text-3xl font-bold text-pokemom-purple">
                ${typeof product.price === 'string' ? product.price : Number(product.price).toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="text-xl text-gray-500 line-through">
                  ${typeof product.originalPrice === 'string' ? product.originalPrice : Number(product.originalPrice).toFixed(2)}
                </span>
              )}
            </div>

            {/* Rating (simulated) */}
            <div className="flex items-center gap-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="h-5 w-5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="text-sm text-gray-600">(247 reviews)</span>
            </div>

            {/* Description */}
            {product.description && (
              <div 
                className="text-gray-600 leading-relaxed prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            )}

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {product.tags.slice(0, 5).map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button 
                onClick={handleAddToCart}
                className="flex-1 bg-pokemom-purple hover:bg-purple-700 text-white font-semibold py-3"
                size="lg"
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                Add to Cart
              </Button>
              <WishlistButton 
                productId={product.id} 
                productName={product.name}
                className="border border-gray-200"
              />
            </div>

            {/* Features */}
            <div className="border-t pt-4 space-y-2 text-sm text-gray-600">
              <div>✅ Free shipping on orders over $50</div>
              <div>✅ 30-day money-back guarantee</div>
              <div>✅ Authentic Pokémon merchandise</div>
              <div>✅ Gift wrapping available</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}