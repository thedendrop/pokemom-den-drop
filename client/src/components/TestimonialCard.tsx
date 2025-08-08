import { Testimonial } from '@shared/schema';
import { Card, CardContent } from '@/components/ui/card';
import { Star } from 'lucide-react';

interface TestimonialCardProps {
  testimonial: Testimonial;
  colorClass?: string;
}

export default function TestimonialCard({ 
  testimonial, 
  colorClass = "from-purple-50 to-pink-50" 
}: TestimonialCardProps) {
  return (
    <Card className={`bg-gradient-to-br ${colorClass} border-0 shadow-lg`}>
      <CardContent className="p-8">
        <div className="flex items-center mb-6">
          <div className="flex text-yellow-400 text-xl">
            {Array.from({ length: testimonial.rating }, (_, i) => (
              <Star key={i} className="h-5 w-5 fill-current" />
            ))}
          </div>
        </div>
        <h4 className="font-poppins font-bold text-xl text-gray-900 mb-4">
          {testimonial.title}
        </h4>
        <p className="text-gray-600 mb-6 italic">
          "{testimonial.content}"
        </p>
        <div className="flex items-center">
          <div className="w-10 h-10 bg-pokemon-purple rounded-full flex items-center justify-center mr-3">
            <span className="text-white font-bold">
              {testimonial.name.charAt(0)}
            </span>
          </div>
          <div>
            <p className="font-semibold text-gray-900">{testimonial.name}</p>
            <p className="text-sm text-gray-500">Verified Customer</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
