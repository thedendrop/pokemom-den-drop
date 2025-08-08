import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Gift } from 'lucide-react';

import _20250806_193834__1_ from "@assets/20250806_193834 (1).jpg";

export default function HeroSection() {
  return (
    <section className="relative bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100 overflow-hidden">
      {/* Background geometric shapes */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-20 h-20 bg-pokemon-amber rounded-full opacity-20 animate-bounce-gentle"></div>
        <div className="absolute top-32 right-20 w-16 h-16 bg-pokemon-emerald rounded-full opacity-20 animate-pulse-slow"></div>
        <div className="absolute bottom-20 left-32 w-24 h-24 bg-pokemon-pink rounded-full opacity-20 animate-bounce-gentle"></div>
      </div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <h2 className="font-poppins font-bold text-4xl md:text-5xl lg:text-6xl text-gray-900 leading-tight mb-6">
              Packed with{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pokemon-purple to-pokemon-pink">
                Surprises
              </span>{' '}
              for Every Young Trainer
            </h2>
            <p className="text-lg md:text-xl text-gray-600 mb-8 leading-relaxed">
              Unbox cards, collectibles, and school-ready gear in every mystery kit! Perfect for birthdays, rewards, or just because.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link href="/products/mystery-boxes">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-pokemon-purple to-pokemon-pink text-white px-8 py-4 rounded-full font-semibold text-lg hover:shadow-lg transform hover:scale-105 transition-all duration-200"
                >
                  <Gift className="mr-2 h-5 w-5" />
                  Shop Mystery Boxes
                </Button>
              </Link>
              <Link href="/products">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-2 border-pokemon-purple text-pokemon-purple px-8 py-4 rounded-full font-semibold text-lg hover:bg-pokemon-purple hover:text-white transition-colors"
                >
                  View Collections
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="relative">
            <div className="bg-gradient-to-br from-pokemon-purple/10 to-pokemon-pink/10 rounded-2xl p-8 border-2 border-pokemon-purple/20">
              <img
                src={_20250806_193834__1_}
                alt="Pokemom Den Mystery Boxes and Collectibles"
                className="rounded-xl w-full h-auto object-contain max-h-[450px] shadow-lg"
                style={{
                  imageRendering: 'crisp-edges' as const,
                  filter: 'contrast(1.1) saturate(1.1) brightness(1.05)',
                }}
                loading="eager"
              />
              
              {/* Decorative elements matching your brand */}
              <div className="absolute -top-3 -right-3 w-12 h-12 bg-gradient-to-br from-pokemon-purple to-pokemon-pink rounded-full flex items-center justify-center shadow-lg animate-pulse">
                <span className="text-white text-xl">✨</span>
              </div>
              <div className="absolute -bottom-3 -left-3 w-12 h-12 bg-gradient-to-br from-pokemon-amber to-pokemon-emerald rounded-full flex items-center justify-center shadow-lg animate-bounce">
                <span className="text-white text-xl">🎁</span>
              </div>
              
              {/* Badge overlay */}
              <div className="absolute top-4 left-4 bg-pokemon-purple text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                Featured Collection
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
