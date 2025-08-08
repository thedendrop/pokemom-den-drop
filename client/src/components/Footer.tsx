import { Link } from 'wouter';
import { Gift, Facebook, Instagram, Twitter } from 'lucide-react';
import { SiTiktok } from 'react-icons/si';
import { useQuery } from '@tanstack/react-query';
import { Category } from '@shared/schema';

import logo_copy from "@assets/logo copy.png";

export default function Footer() {
  // Fetch categories dynamically from your Shopify store
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  return (
    <footer className="bg-gray-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-2 mb-6">
              <img 
                src={logo_copy} 
                alt="The Pokemom Den Logo" 
                className="w-10 h-10 object-contain"
              />
              <div>
                <h4 className="font-poppins font-bold text-xl">The Pokemom Den</h4>
                <p className="text-sm text-purple-300">Pokémom Adventures</p>
              </div>
            </div>
            <p className="text-gray-300 mb-4">
              Creating magical moments for young trainers with carefully curated mystery boxes and accessories.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-pokemom-purple transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-pokemom-purple transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-pokemom-purple transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-pokemom-purple transition-colors">
                <SiTiktok className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Shop Categories */}
          <div>
            <h5 className="font-poppins font-bold text-lg mb-6">Shop Categories</h5>
            <ul className="space-y-3">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link href={`/products/${category.slug}`} className="text-gray-300 hover:text-white transition-colors">
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="font-poppins font-bold text-lg mb-6">Quick Links</h5>
            <ul className="space-y-3">
              <li>
                <Link href="/" className="text-gray-300 hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/products" className="text-gray-300 hover:text-white transition-colors">
                  Shop All
                </Link>
              </li>
              <li>
                <a href="https://thedendrop.myshopify.com/pages/contact-us" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="https://thedendrop.myshopify.com/pages/shipping-policy" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors">
                  Shipping Policy
                </a>
              </li>
              <li>
                <a href="https://thedendrop.myshopify.com/pages/refund-policy" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors">
                  Refund Policy
                </a>
              </li>
              <li>
                <a href="https://thedendrop.myshopify.com/pages/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="https://thedendrop.myshopify.com/pages/terms-of-service" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors">
                  Terms Of Service
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h5 className="font-poppins font-bold text-lg mb-6">Get in Touch</h5>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <span className="text-pokemom-purple">📧</span>
                <span className="text-gray-300">hello@thedendrop.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-pokemom-purple">🕒</span>
                <span className="text-gray-300">Mon-Fri 9am-6pm EST</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm mb-4 md:mb-0">
              © 2024 The Pokemom Den. All rights reserved.
            </p>
            <div className="flex space-x-6 text-sm">
              <a href="https://thedendrop.myshopify.com/pages/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
                Privacy Policy
              </a>
              <a href="https://thedendrop.myshopify.com/pages/terms-of-service" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
                Terms Of Service
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
