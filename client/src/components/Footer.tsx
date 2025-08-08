import { Link } from 'wouter';
import { Gift, Facebook, Instagram, Twitter } from 'lucide-react';
import { SiTiktok } from 'react-icons/si';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-2 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-pokemon-purple to-pokemon-pink rounded-full flex items-center justify-center">
                <Gift className="text-white text-lg" />
              </div>
              <div>
                <h4 className="font-poppins font-bold text-xl">The Den Drop</h4>
                <p className="text-sm text-purple-300">Pokémom Adventures</p>
              </div>
            </div>
            <p className="text-gray-300 mb-4">
              Creating magical moments for young trainers with carefully curated mystery boxes and accessories.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-pokemon-purple transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-pokemon-purple transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-pokemon-purple transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-pokemon-purple transition-colors">
                <SiTiktok className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="font-poppins font-bold text-lg mb-6">Quick Links</h5>
            <ul className="space-y-3">
              <li>
                <Link href="/products/mystery-boxes" className="text-gray-300 hover:text-white transition-colors">
                  Mystery Boxes
                </Link>
              </li>
              <li>
                <Link href="/products/accessories-toys" className="text-gray-300 hover:text-white transition-colors">
                  Accessories & Toys
                </Link>
              </li>
              <li>
                <Link href="/products/birthday-bags" className="text-gray-300 hover:text-white transition-colors">
                  Birthday Bags
                </Link>
              </li>
              <li>
                <Link href="/products/stationery" className="text-gray-300 hover:text-white transition-colors">
                  Stationery
                </Link>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  About Us
                </a>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h5 className="font-poppins font-bold text-lg mb-6">Customer Service</h5>
            <ul className="space-y-3">
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  Shipping Info
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  Returns & Exchanges
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  Size Guide
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h5 className="font-poppins font-bold text-lg mb-6">Get in Touch</h5>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <span className="text-pokemon-purple">📧</span>
                <span className="text-gray-300">hello@thedendrop.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-pokemon-purple">📞</span>
                <span className="text-gray-300">1-800-DEN-DROP</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-pokemon-purple">🕒</span>
                <span className="text-gray-300">Mon-Fri 9am-6pm EST</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm mb-4 md:mb-0">
              © 2024 The Den Drop. All rights reserved.
            </p>
            <div className="flex space-x-6 text-sm">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                Terms of Service
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
