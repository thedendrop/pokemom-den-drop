import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Search, ShoppingCart, Menu, Gift, User, LogOut, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/contexts/CartContext';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { Category } from '@shared/schema';
import { useAuth, useLogout } from '@/hooks/useAuth';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

import logo_copy from "@assets/logo copy.png";

export default function Header() {
  const [location] = useLocation();
  const { getCartItemCount } = useCart();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const logoutMutation = useLogout();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartItemCount = getCartItemCount();
  
  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Close mobile menu if open
      setMobileMenuOpen(false);
      window.location.href = `/products?search=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  const handleSearchInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch(e);
    }
  };

  // Fetch categories dynamically from your Shopify store
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  // Create navigation items from your real Shopify categories
  const navItems = categories.map(category => ({
    name: category.name,
    href: `/products/${category.slug}`
  }));

  return (
    <header className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 md:h-20 gap-2">
          {/* Logo */}
          <Link 
            href="/" 
            className="flex items-center space-x-2"
            onClick={(e) => {
              console.log('Logo clicked - navigating to home');
              // Force navigation without relying on browser cache
              e.preventDefault();
              window.location.href = '/';
            }}
          >
            <img 
              src={logo_copy} 
              alt="The Pokemom Den Logo" 
              className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
              onError={(e) => {
                console.error('Logo failed to load');
                e.currentTarget.style.display = 'none';
              }}
            />
            
          </Link>

          {/* Search Bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <form onSubmit={handleSearch} className="relative w-full">
              <Input
                type="text"
                placeholder="Search for mystery boxes, toys..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchInput}
                autoComplete="off"
                spellCheck="false"
                className="w-full pl-10 pr-12 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-pokemom-purple focus:border-transparent"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Button
                type="submit"
                size="sm"
                className="absolute right-1 top-1/2 transform -translate-y-1/2 bg-pokemom-purple hover:bg-purple-700 text-white rounded-full p-1.5 h-8 w-8"
              >
                <Search className="h-3 w-3" />
              </Button>
            </form>
          </div>

          {/* Navigation & Cart */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Desktop Navigation */}
            <nav className="hidden lg:flex space-x-6">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-gray-700 hover:text-pokemom-purple transition-colors text-[14px] text-center font-bold"
                >
                  {item.name}
                </Link>
              ))}
            </nav>

            {/* User Account & Cart Buttons */}
            <div className="flex items-center gap-1 sm:gap-2">
              {/* Admin Links for admin users - check email for admin@thedendrop.com */}
              {!authLoading && isAuthenticated && user && (user as any).email === 'admin@thedendrop.com' && (
                <div className="flex items-center gap-2">
                  <Link href="/admin">
                    <Button variant="ghost" size="sm" className="text-pokemom-purple font-semibold">
                      Admin Dashboard
                    </Button>
                  </Link>
                  <Link href="/admin/inventory">
                    <Button variant="ghost" size="sm" className="text-pokemom-purple">
                      Inventory
                    </Button>
                  </Link>
                  <Link href="/admin/chats">
                    <Button variant="ghost" size="sm" className="text-pokemom-purple">
                      Support
                    </Button>
                  </Link>
                  <Link href="/admin/quickbooks">
                    <Button variant="ghost" size="sm" className="text-pokemom-purple">
                      QuickBooks
                    </Button>
                  </Link>
                </div>
              )}
              {!authLoading && (
                <>
                  {isAuthenticated ? (
                    <div className="flex items-center gap-2">
                      <Link href="/profile">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="hidden sm:flex items-center gap-2"
                        >
                          <User className="h-4 w-4" />
                          <span className="hidden md:inline">Profile</span>
                        </Button>
                      </Link>
                      <Link href="/orders">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="hidden sm:flex items-center gap-2"
                        >
                          <Package className="h-4 w-4" />
                          <span className="hidden md:inline">Orders</span>
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleLogout}
                        className="hidden sm:flex items-center gap-2"
                      >
                        <LogOut className="h-4 w-4" />
                        <span className="hidden md:inline">Logout</span>
                      </Button>
                    </div>
                  ) : (
                    <Link href="/login">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="hidden sm:flex items-center gap-2"
                      >
                        <User className="h-4 w-4" />
                        <span className="hidden md:inline">Login</span>
                      </Button>
                    </Link>
                  )}
                </>
              )}
              
              <Link href="/cart" className="relative">
                <Button
                  size="sm"
                  className="bg-pokemom-purple text-white hover:bg-purple-700 transition-colors rounded-full p-2"
                >
                  <ShoppingCart className="h-4 w-4" />
                </Button>
                {cartItemCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 bg-pokemom-pink text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                    {cartItemCount}
                  </Badge>
                )}
              </Link>
            </div>

            {/* Mobile Menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="lg:hidden">
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <SheetHeader>
                  <SheetTitle className="font-poppins">Menu</SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-4">
                  {/* Mobile Search */}
                  <form onSubmit={handleSearch} className="relative">
                    <Input
                      type="text"
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={handleSearchInput}
                      autoComplete="off"
                      spellCheck="false"
                      className="w-full pl-10 pr-12"
                    />
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Button
                      type="submit"
                      size="sm"
                      className="absolute right-1 top-1/2 transform -translate-y-1/2 bg-pokemom-purple hover:bg-purple-700 text-white rounded-full p-1.5 h-8 w-8"
                    >
                      <Search className="h-3 w-3" />
                    </Button>
                  </form>

                  {/* Mobile Navigation */}
                  <nav className="space-y-3">
                    {navItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="block text-gray-700 hover:text-pokemom-purple font-medium transition-colors py-2"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {item.name}
                      </Link>
                    ))}
                    
                    {/* Mobile Auth Links */}
                    <div className="pt-4 border-t">
                      {!authLoading && (
                        <>
                          {isAuthenticated ? (
                            <>
                              <Link
                                href="/profile"
                                className="block text-gray-700 hover:text-pokemom-purple font-medium transition-colors py-2"
                                onClick={() => setMobileMenuOpen(false)}
                              >
                                My Profile
                              </Link>
                              <Link
                                href="/orders"
                                className="block text-gray-700 hover:text-pokemom-purple font-medium transition-colors py-2"
                                onClick={() => setMobileMenuOpen(false)}
                              >
                                My Orders
                              </Link>
                              <button
                                onClick={() => {
                                  handleLogout();
                                  setMobileMenuOpen(false);
                                }}
                                className="block w-full text-left text-gray-700 hover:text-pokemom-purple font-medium transition-colors py-2"
                              >
                                Logout
                              </button>
                            </>
                          ) : (
                            <Link
                              href="/login"
                              className="block text-gray-700 hover:text-pokemom-purple font-medium transition-colors py-2"
                              onClick={() => setMobileMenuOpen(false)}
                            >
                              Login / Sign Up
                            </Link>
                          )}
                        </>
                      )}
                    </div>
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
