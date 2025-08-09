import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Category, Product, Testimonial } from '@shared/schema';
import HeroSection from '@/components/HeroSection';
import CategoryCard from '@/components/CategoryCard';
import ProductCard from '@/components/ProductCard';
import TestimonialCard from '@/components/TestimonialCard';
import Newsletter from '@/components/Newsletter';
import SEO from '@/components/SEO';
import LoadingSpinner from '@/components/LoadingSpinner';
import FloatingPokemon from '@/components/FloatingPokemon';
import PokemonPopup, { useRandomPokemonPopup } from '@/components/PokemonPopup';
import RecentlyViewed from '@/components/RecentlyViewed';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { trackWaitlistSignup } from '@/utils/analytics';

import ownerPhoto from "@assets/494675124_3919258244886630_1586065810209003273_n_1754671785947.jpg";
import viridiaImage from "@assets/chibi pokemon.ps_1754672564917.png";
import lemoraImage from "@assets/photo (19)_1754673243472.jpeg";

export default function Home() {
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const { toast } = useToast();
  const { popup, showRandomPopup, hidePopup } = useRandomPokemonPopup();
  
  const { data: categories = [], isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });



  const { data: testimonials = [], isLoading: testimonialsLoading } = useQuery<Testimonial[]>({
    queryKey: ['/api/testimonials'],
  });

  const waitlistMutation = useMutation({
    mutationFn: async (data: { email: string; name?: string }) => {
      return await apiRequest('POST', '/api/newsletter', data);
    },
    onSuccess: () => {
      toast({
        title: "You're on the list!",
        description: "Thanks for joining the Den Drop waitlist. We'll notify you when we launch!",
      });
      setWaitlistEmail('');
      trackWaitlistSignup();
    },
    onError: (error: any) => {
      toast({
        title: "Oops, something went wrong",
        description: error.message || "Please try again later",
        variant: "destructive",
      });
    },
  });

  const handleWaitlistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail) {
      toast({
        title: "Email required",
        description: "Please enter your email address",
        variant: "destructive",
      });
      return;
    }
    waitlistMutation.mutate({ email: waitlistEmail, name: 'Den Drop Waitlist' });
  };

  const categoryColorClasses = [
    "from-purple-50 to-pink-50",
    "from-blue-50 to-emerald-50", 
    "from-pink-50 to-amber-50",
    "from-emerald-50 to-blue-50"
  ];

  const testimonialColorClasses = [
    "from-purple-50 to-pink-50",
    "from-blue-50 to-emerald-50",
    "from-amber-50 to-pink-50"
  ];

  // Show welcome popup after page loads
  useEffect(() => {
    const timer = setTimeout(() => {
      showRandomPopup("Welcome to The Pokémom Den! Discover magical surprises for young trainers! 🌟");
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div>
      <SEO 
        title="Home"
        description="Discover magical Pokémon mystery boxes and accessories at The Pokémom Den. Curated collections for young trainers with free shipping on orders over $50!"
        keywords="pokemom mystery boxes, pokemom accessories, kids toys, pokemom collectibles, mystery boxes for kids, pokemom gifts, pokemom den"
      />
      
      {/* Cute floating Pokemon characters */}
      <FloatingPokemon character="pikachu" position="top-right" size="medium" delay={1000} />
      <FloatingPokemon character="eevee" position="bottom-left" size="small" delay={3000} />
      <FloatingPokemon character="jigglypuff" position="top-left" size="small" delay={5000} />
      
      {/* Welcome Pokemon popup */}
      <PokemonPopup 
        show={popup.show}
        character={popup.character}
        message={popup.message}
        onClose={hidePopup}
        duration={6000}
      />
      <HeroSection />

      {/* About Us Section */}
      <section className="mobile-section-padding sm:py-16 bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center mb-8 sm:mb-12">
            <div>
              <h2 className="font-poppins font-bold text-2xl sm:text-3xl md:text-4xl text-gray-900 mb-4 sm:mb-6">
                About <span className="text-pokemom-purple">The Pokemom Den</span>
              </h2>
              <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
                Welcome to The Pokemom Den, where every package is crafted with love for young Pokémon trainers! 
                We specialize in creating magical moments through carefully curated mystery boxes, accessories, and 
                collectibles that spark imagination and joy. Our mission is to bring the wonder of Pokémon adventures 
                right to your doorstep, making every unboxing an unforgettable experience.
              </p>
            </div>
            <div className="flex justify-center lg:justify-end">
              <img 
                src={ownerPhoto} 
                alt="The Pokemom Den Owner" 
                className="w-80 h-80 object-cover rounded-2xl shadow-xl"
                loading="lazy"
              />
            </div>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 mobile-card-spacing md:gap-8 text-center">
            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-lg">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-pokemom-purple to-pokemom-pink rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <span className="text-xl sm:text-2xl">🎁</span>
              </div>
              <h3 className="font-bold text-base sm:text-lg text-gray-900 mb-2">Curated with Care</h3>
              <p className="text-sm sm:text-base text-gray-600">Every mystery box is thoughtfully assembled with premium items and exclusive surprises.</p>
            </div>
            
            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-lg">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-pokemom-purple to-pokemom-pink rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <span className="text-xl sm:text-2xl">✨</span>
              </div>
              <h3 className="font-bold text-base sm:text-lg text-gray-900 mb-2">Magic in Every Box</h3>
              <p className="text-sm sm:text-base text-gray-600">We believe in creating moments of pure joy and excitement for every young trainer.</p>
            </div>
            
            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-lg sm:col-span-2 lg:col-span-1">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-pokemom-purple to-pokemom-pink rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <span className="text-xl sm:text-2xl">💝</span>
              </div>
              <h3 className="font-bold text-base sm:text-lg text-gray-900 mb-2">Family-First Approach</h3>
              <p className="text-sm sm:text-base text-gray-600">Built by parents for parents, we understand what makes kids smile and families happy.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Den Drop Coming Soon Section */}
      <section className="mobile-section-padding sm:py-16 bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 relative overflow-hidden">
        {/* Decorative sparkles */}
        <div className="absolute top-10 left-10 w-4 h-4 bg-yellow-300 rounded-full opacity-60 animate-pulse"></div>
        <div className="absolute top-32 right-20 w-3 h-3 bg-pink-300 rounded-full opacity-60 animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-32 w-2 h-2 bg-blue-300 rounded-full opacity-60 animate-pulse delay-2000"></div>
        <div className="absolute bottom-40 right-10 w-5 h-5 bg-purple-300 rounded-full opacity-60 animate-pulse delay-500"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-12">
            <div className="inline-block bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-2 rounded-full text-sm font-semibold mb-6 shadow-lg">
              ✨ Coming Soon ✨
            </div>
            <h2 className="font-poppins font-bold text-2xl sm:text-4xl md:text-5xl text-gray-900 mb-4 sm:mb-6">
              Introducing <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500">Den Drop</span>
            </h2>
            <p className="text-base sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              The magical emotional wellness toolkit that helps kids understand their big feelings through collectible creatures and story-based adventures
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
            <div className="order-2 lg:order-1">
              <div className="space-y-8">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-purple-400 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl">💕</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Emotional Growth Made Fun</h3>
                    <p className="text-gray-600">Transform learning about feelings into an exciting collectible card adventure that kids actually want to play</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-emerald-400 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl">🌱</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Parent-Child Connection</h3>
                    <p className="text-gray-600">Guided activities that bring families together while building emotional intelligence and coping skills</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl">✨</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Screen-Free Magic</h3>
                    <p className="text-gray-600">Physical cards, story scrolls, and hands-on activities that encourage real-world emotional practice</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2 flex justify-center">
              <div className="grid gap-8 md:grid-cols-2">
                {/* Viridia */}
                <div className="relative">
                  <div className="w-64 h-64 bg-gradient-to-br from-emerald-100 to-green-200 rounded-full flex items-center justify-center shadow-2xl transform hover:scale-105 transition-transform duration-300">
                    <img 
                      src={viridiaImage} 
                      alt="Viridia, a Den Drop creature that teaches patience and resilience" 
                      className="w-48 h-48 object-contain"
                      loading="lazy"
                    />
                  </div>
                  <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 bg-white rounded-2xl px-4 py-2 shadow-lg">
                    <p className="text-center">
                      <span className="text-base font-bold text-gray-900">Meet Viridia™</span>
                      <br />
                      <span className="text-xs text-gray-600">Nature • Growth • Patience</span>
                    </p>
                  </div>
                </div>

                {/* Lemora */}
                <div className="relative">
                  <div className="w-64 h-64 bg-gradient-to-br from-purple-100 to-pink-200 rounded-full flex items-center justify-center shadow-2xl transform hover:scale-105 transition-transform duration-300">
                    <img 
                      src={lemoraImage} 
                      alt="Lemora, a Den Drop creature that teaches emotional balance and mindfulness" 
                      className="w-48 h-48 object-contain"
                      loading="lazy"
                    />
                  </div>
                  <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 bg-white rounded-2xl px-4 py-2 shadow-lg">
                    <p className="text-center">
                      <span className="text-base font-bold text-gray-900">Meet Lemora™</span>
                      <br />
                      <span className="text-xs text-gray-600">Calm • Balance • Peace</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Waitlist Signup */}
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-white rounded-3xl shadow-xl p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Join the Den Drop Waitlist</h3>
              <p className="text-gray-600 mb-6">Be the first to know when Den Drop launches and get exclusive early access to our starter sets!</p>
              
              <form onSubmit={handleWaitlistSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                <input 
                  type="email" 
                  placeholder="Enter your email address"
                  value={waitlistEmail}
                  onChange={(e) => setWaitlistEmail(e.target.value)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                  autoComplete="email"
                  disabled={waitlistMutation.isPending}
                />
                <button 
                  type="submit"
                  disabled={waitlistMutation.isPending}
                  className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-8 py-3 rounded-2xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-200 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {waitlistMutation.isPending ? 'Joining...' : 'Join Waitlist'}
                </button>
              </form>
              
              <p className="text-xs text-gray-500 mt-4">No spam, just updates on our emotional wellness journey for kids</p>
            </div>
          </div>
          
          {/* Copyright Notice */}
          <div className="text-center mt-8">
            <p className="text-xs text-gray-400">
              Den Drop™ creatures and characters are original copyrighted intellectual property. All rights reserved.
            </p>
          </div>
        </div>
      </section>

      {/* Product Categories */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="font-poppins font-bold text-3xl md:text-4xl text-gray-900 mb-4">
              Explore Our <span className="text-pokemom-purple">Pokémom</span> Collections
            </h3>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              From mystery boxes to birthday essentials, discover the perfect surprise for every young trainer
            </p>
          </div>

          {categoriesLoading ? (
            <div className="flex justify-center items-center py-16">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {categories.map((category, index) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  colorClass={categoryColorClasses[index % categoryColorClasses.length]}
                />
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link href="/products">
              <Button
                size="lg"
                className="bg-gradient-to-r from-pokemom-purple to-pokemom-pink text-white px-8 py-3 rounded-full font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-200"
              >
                View All Collections
              </Button>
            </Link>
          </div>
        </div>
      </section>



      {/* Recently Viewed Products */}
      <RecentlyViewed />

      {/* Testimonials */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="font-poppins font-bold text-3xl md:text-4xl text-gray-900 mb-4">
              Loved by the <span className="text-pokemom-purple">Den Community</span>
            </h3>
            <p className="text-lg text-gray-600">See what parents and kids are saying about their Pokemom Den experience</p>
          </div>

          {testimonialsLoading ? (
            <div className="flex justify-center items-center py-16">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <TestimonialCard
                  key={testimonial.id}
                  testimonial={testimonial}
                  colorClass={testimonialColorClasses[index % testimonialColorClasses.length]}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <Newsletter />
    </div>
  );
}
