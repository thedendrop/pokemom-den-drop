import { Link } from 'wouter';
import { Category } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

interface CategoryCardProps {
  category: Category;
  colorClass?: string;
}

export default function CategoryCard({ category, colorClass = "from-purple-50 to-pink-50" }: CategoryCardProps) {
  return (
    <Link href={`/products/${category.slug}`} className="block">
      <div className={`group bg-gradient-to-br ${colorClass} rounded-2xl p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer`}>
        <div className="mb-4">
          <img
            src={category.imageUrl || '/category-placeholder.webp'}
            alt={category.name}
            className="w-full h-48 object-cover rounded-xl transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </div>
        <h4 className="font-poppins font-bold text-xl text-gray-900 mb-2 group-hover:text-pokemom-purple transition-colors">
          {category.name}
        </h4>
        
        <div className="text-pokemom-purple font-semibold hover:text-purple-700 transition-colors flex items-center">
          Shop Now <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );
}
