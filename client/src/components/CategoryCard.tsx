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
    <div className={`group bg-gradient-to-br ${colorClass} rounded-2xl p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer`}>
      <div className="mb-4">
        <img
          src={category.imageUrl || '/category-placeholder.webp'}
          alt={category.name}
          className="w-full h-48 object-cover rounded-xl"
        />
      </div>
      <h4 className="font-poppins font-bold text-xl text-gray-900 mb-2">
        {category.name}
      </h4>
      <p className="text-gray-600 mb-4">{category.description}</p>
      <Link href={`/products/${category.slug}`}>
        <Button
          variant="ghost"
          className="text-pokemom-purple font-semibold hover:text-purple-700 transition-colors p-0 h-auto"
        >
          Shop Now <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
      </Link>
    </div>
  );
}
