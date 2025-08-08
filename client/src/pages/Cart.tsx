import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Link } from 'wouter';
import { Minus, Plus, Trash2, ArrowLeft, ShoppingBag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import SEO from '@/components/SEO';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

export default function Cart() {
  const { 
    cartItems, 
    isLoading, 
    updateQuantity, 
    removeFromCart, 
    clearCart,
    getCartTotal,
    getCartItemCount 
  } = useCart();

  const [isCreatingCheckout, setIsCreatingCheckout] = useState(false);
  const { toast } = useToast();
  const cartTotal = getCartTotal();
  const itemCount = getCartItemCount();

  const handleCheckout = async () => {
    setIsCreatingCheckout(true);
    
    try {
      const sessionId = localStorage.getItem('cartSessionId') || 'default';
      const response = await apiRequest('POST', '/api/create-checkout', { sessionId });
      const data = await response.json();
      
      if (data.checkoutUrl) {
        // Redirect to Shopify checkout
        window.location.href = data.checkoutUrl;
      } else {
        toast({
          title: 'Checkout Error',
          description: data.message || 'Failed to create checkout session',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast({
        title: 'Checkout Error',
        description: 'Failed to proceed to checkout. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsCreatingCheckout(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-16">
        <SEO 
          title="Shopping Cart"
          description="Review your Pokémon mystery box and accessory selections. Complete your magical shopping experience at The Pokémom Den."
          keywords="shopping cart, pokemon mystery box checkout, pokemom den cart"
        />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-8 w-1/4"></div>
            <div className="space-y-4">
              {Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="h-24 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-16">
        <SEO 
          title="Shopping Cart - Empty"
          description="Your cart is empty. Explore our magical Pokémon mystery boxes and accessories to start your adventure!"
        />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <ShoppingBag className="mx-auto h-24 w-24 text-gray-300 mb-4" />
            <h1 className="font-poppins font-bold text-3xl text-gray-900 mb-4">
              Your cart is empty
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              Looks like you haven't added any magical surprises to your cart yet!
            </p>
            <Link href="/products">
              <Button
                size="lg"
                className="bg-gradient-to-r from-pokemom-purple to-pokemom-pink text-white px-8 py-3 rounded-full font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-200"
              >
                Start Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-16">
      <SEO 
        title={`Shopping Cart (${itemCount} items)`}
        description={`Review your ${itemCount} selected Pokémon mystery box${itemCount > 1 ? 'es' : ''} and complete your magical shopping experience at The Pokémom Den.`}
        keywords="shopping cart, pokemon mystery box checkout, pokemom den cart, review order"
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-poppins font-bold text-3xl md:text-4xl text-gray-900">
              Shopping Cart
            </h1>
            <p className="text-gray-600 mt-2">
              {itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart
            </p>
          </div>
          <Link href="/products">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Continue Shopping
            </Button>
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <Card key={item.id} className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    {/* Product Image */}
                    <Link href={`/product/${item.product.slug}`}>
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        className="w-20 h-20 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                      />
                    </Link>

                    {/* Product Info */}
                    <div className="flex-1">
                      <Link href={`/product/${item.product.slug}`}>
                        <h3 className="font-semibold text-lg text-gray-900 hover:text-pokemom-purple transition-colors">
                          {item.product.name}
                        </h3>
                      </Link>
                      {item.product.tags && item.product.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {item.product.tags.slice(0, 2).map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center space-x-2 mt-2">
                        <span className="text-xl font-bold text-pokemom-purple">
                          ${item.product.price}
                        </span>
                        {item.product.originalPrice && (
                          <span className="text-sm text-gray-400 line-through">
                            ${item.product.originalPrice}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center border border-gray-300 rounded-lg">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="px-3 py-1 font-semibold min-w-[2rem] text-center">
                          {item.quantity}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Item Total */}
                    <div className="text-right">
                      <p className="font-bold text-lg">
                        ${(parseFloat(item.product.price) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Clear Cart Button */}
            <div className="flex justify-end">
              <Button
                variant="outline"
                onClick={clearCart}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Clear Cart
              </Button>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="font-poppins">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Subtotal ({itemCount} items)</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="text-green-600 font-medium">FREE</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Taxes</span>
                  <span>Calculated at checkout</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-pokemom-purple">${cartTotal.toFixed(2)}</span>
                </div>
                
                {/* Promo Code Section */}
                <div className="bg-gradient-to-r from-pokemom-purple to-pokemom-pink p-4 rounded-lg text-white text-center">
                  <p className="font-semibold mb-1">Use Code: SAVE10</p>
                  <p className="text-sm opacity-90">Get 10% off your first order!</p>
                </div>

                <Button
                  size="lg"
                  onClick={handleCheckout}
                  disabled={isCreatingCheckout}
                  className="mobile-touch-target w-full bg-gradient-to-r from-pokemom-purple to-pokemom-pink text-white py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {isCreatingCheckout ? 'Creating Checkout...' : 'Proceed to Checkout'}
                </Button>

                <div className="text-center space-y-2">
                  <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                    <span>🚚</span>
                    <span>Free shipping on all orders</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                    <span>🔒</span>
                    <span>Secure checkout guaranteed</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                    <span>💝</span>
                    <span>Beautiful gift packaging included</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
