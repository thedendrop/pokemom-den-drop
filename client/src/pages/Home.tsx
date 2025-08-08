import { useQuery } from '@tanstack/react-query';
import { Category, Product, Testimonial } from '@shared/schema';
import HeroSection from '@/components/HeroSection';
import CategoryCard from '@/components/CategoryCard';
import ProductCard from '@/components/ProductCard';
import TestimonialCard from '@/components/TestimonialCard';
import Newsletter from '@/components/Newsletter';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';

import ownerPhoto from "@assets/494675124_3919258244886630_1586065810209003273_n_1754671785947.jpg";

export default function Home() {
  const { data: categories = [], isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  const { data: featuredProducts = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ['/api/products', { featured: true }],
  });

  const { data: testimonials = [], isLoading: testimonialsLoading } = useQuery<Testimonial[]>({
    queryKey: ['/api/testimonials'],
  });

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

  return (
    <div>
      <HeroSection />

      {/* About Us Section */}
      <section className="py-16 bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-12">
            <div>
              <h2 className="font-poppins font-bold text-3xl md:text-4xl text-gray-900 mb-6">
                About <span className="text-pokemom-purple">The Pokemom Den</span>
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed">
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
              />
            </div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <div className="w-16 h-16 bg-gradient-to-br from-pokemom-purple to-pokemom-pink rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎁</span>
              </div>
              <h3 className="font-bold text-lg text-gray-900 mb-2">Curated with Care</h3>
              <p className="text-gray-600">Every mystery box is thoughtfully assembled with premium items and exclusive surprises.</p>
            </div>
            
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <div className="w-16 h-16 bg-gradient-to-br from-pokemom-purple to-pokemom-pink rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">✨</span>
              </div>
              <h3 className="font-bold text-lg text-gray-900 mb-2">Magic in Every Box</h3>
              <p className="text-gray-600">We believe in creating moments of pure joy and excitement for every young trainer.</p>
            </div>
            
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <div className="w-16 h-16 bg-gradient-to-br from-pokemom-purple to-pokemom-pink rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💝</span>
              </div>
              <h3 className="font-bold text-lg text-gray-900 mb-2">Family-First Approach</h3>
              <p className="text-gray-600">Built by parents for parents, we understand what makes kids smile and families happy.</p>
            </div>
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
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="bg-gray-200 animate-pulse rounded-2xl h-80"></div>
              ))}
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

      {/* Featured Products */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="font-poppins font-bold text-3xl md:text-4xl text-gray-900 mb-4">
              Featured <span className="text-pokemom-pink">Products</span>
            </h3>
            <p className="text-lg text-gray-600">Our most popular items loved by trainers everywhere</p>
          </div>

          {productsLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="bg-gray-200 animate-pulse rounded-2xl h-96"></div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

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
            <div className="grid md:grid-cols-3 gap-8">
              {Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="bg-gray-200 animate-pulse rounded-2xl h-64"></div>
              ))}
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
