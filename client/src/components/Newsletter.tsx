import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const { toast } = useToast();

  const newsletterMutation = useMutation({
    mutationFn: async (email: string) => {
      const res = await apiRequest('POST', '/api/newsletter', { email });
      return await res.json();
    },
    onSuccess: () => {
      setEmail('');
      toast({
        title: 'Success!',
        description: 'Thank you for subscribing! Welcome to The Pokemom Den community.',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to subscribe to newsletter. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      newsletterMutation.mutate(email);
    }
  };

  return (
    <section className="py-16 bg-gradient-to-r from-pokemom-purple to-pokemom-pink">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="mb-8">
          <img
            src="https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&h=200"
            alt="Gift box newsletter"
            className="w-32 h-32 mx-auto rounded-full shadow-lg object-cover"
          />
        </div>
        <h3 className="font-poppins font-bold text-3xl md:text-4xl text-white mb-4">
          Be the first to know about new collections and exclusive offers
        </h3>
        <p className="text-xl text-purple-100 mb-8">
          Join thousands of families discovering magical surprises
        </p>
        
        <form onSubmit={handleSubmit} className="max-w-md mx-auto">
          <div className="flex flex-col sm:flex-row gap-4">
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1 px-6 py-4 rounded-full text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-purple-300"
            />
            <Button
              type="submit"
              disabled={newsletterMutation.isPending}
              className="bg-white text-pokemom-purple px-8 py-4 rounded-full font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              {newsletterMutation.isPending ? 'Subscribing...' : 'Subscribe'}
            </Button>
          </div>
          <p className="text-purple-100 text-sm mt-4">
            No spam, unsubscribe at any time. We respect your privacy.
          </p>
        </form>
      </div>
    </section>
  );
}
