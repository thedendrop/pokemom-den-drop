import { useState } from 'react';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface WishlistButtonProps {
  productId: string;
  productName: string;
  className?: string;
}

export default function WishlistButton({ productId, productName, className }: WishlistButtonProps) {
  const [isWishlisted, setIsWishlisted] = useState(() => {
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    return wishlist.includes(productId);
  });
  const { toast } = useToast();

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    let newWishlist;
    
    if (isWishlisted) {
      newWishlist = wishlist.filter((id: string) => id !== productId);
      setIsWishlisted(false);
      toast({
        title: "Removed from Wishlist",
        description: `${productName} removed from your wishlist`,
      });
    } else {
      newWishlist = [...wishlist, productId];
      setIsWishlisted(true);
      toast({
        title: "Added to Wishlist",
        description: `${productName} added to your wishlist`,
      });
    }
    
    localStorage.setItem('wishlist', JSON.stringify(newWishlist));
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleWishlist}
      className={cn(
        "h-10 w-10 rounded-full p-0 hover:bg-pink-50 transition-colors",
        className
      )}
      aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
    >
      <Heart 
        className={cn(
          "h-5 w-5 transition-colors",
          isWishlisted 
            ? "fill-pink-500 text-pink-500" 
            : "text-gray-400 hover:text-pink-500"
        )}
      />
    </Button>
  );
}