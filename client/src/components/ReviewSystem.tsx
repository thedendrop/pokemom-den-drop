import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star, ThumbsUp, ThumbsDown, Verified } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Review {
  id: string;
  name: string;
  avatar?: string;
  rating: number;
  title: string;
  content: string;
  date: string;
  verified: boolean;
  helpful: number;
  images?: string[];
}

interface ReviewSystemProps {
  productId: string;
  productName: string;
}

export default function ReviewSystem({ productId, productName }: ReviewSystemProps) {
  const [reviews] = useState<Review[]>([
    {
      id: '1',
      name: 'Sarah M.',
      rating: 5,
      title: 'Amazing mystery box!',
      content: 'My daughter absolutely loved this mystery box! The Pokemom cards were authentic and the surprise toys were high quality. Will definitely order again!',
      date: '2025-01-15',
      verified: true,
      helpful: 23,
      images: ['https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=200&h=200&fit=crop']
    },
    {
      id: '2', 
      name: 'Mike R.',
      rating: 4,
      title: 'Great value for money',
      content: 'Good variety of items. My son was thrilled with the Pokemom figures. Shipping was fast too!',
      date: '2025-01-12',
      verified: true,
      helpful: 18
    },
    {
      id: '3',
      name: 'Jennifer L.',
      rating: 5,
      title: 'Perfect gift idea!',
      content: 'Bought this as a birthday gift and it was a huge hit! The packaging is beautiful and everything inside was premium quality.',
      date: '2025-01-10',
      verified: false,
      helpful: 12
    }
  ]);

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, title: '', content: '' });
  const { toast } = useToast();

  const averageRating = reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length;
  const ratingDistribution = [5, 4, 3, 2, 1].map(rating => ({
    rating,
    count: reviews.filter(r => r.rating === rating).length,
    percentage: (reviews.filter(r => r.rating === rating).length / reviews.length) * 100
  }));

  const handleSubmitReview = () => {
    toast({
      title: "Review Submitted!",
      description: "Thank you for your feedback. Your review will be published after verification.",
    });
    setShowReviewForm(false);
    setNewReview({ rating: 5, title: '', content: '' });
  };

  const renderStars = (rating: number, size = 'h-4 w-4') => (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${
            star <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'
          }`}
        />
      ))}
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Rating Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            Customer Reviews
            <Badge variant="secondary">{reviews.length} reviews</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Average Rating */}
            <div className="text-center">
              <div className="text-5xl font-bold text-pokemom-purple mb-2">
                {averageRating.toFixed(1)}
              </div>
              {renderStars(Math.round(averageRating), 'h-6 w-6')}
              <p className="text-gray-600 mt-2">Based on {reviews.length} reviews</p>
            </div>

            {/* Rating Distribution */}
            <div className="space-y-2">
              {ratingDistribution.map(({ rating, count, percentage }) => (
                <div key={rating} className="flex items-center gap-3">
                  <span className="text-sm w-8">{rating} ★</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-amber-400 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-8">{count}</span>
                </div>
              ))}
            </div>
          </div>

          <Button
            onClick={() => setShowReviewForm(!showReviewForm)}
            className="mt-6 bg-pokemom-purple hover:bg-purple-700"
          >
            Write a Review
          </Button>
        </CardContent>
      </Card>

      {/* Review Form */}
      {showReviewForm && (
        <Card>
          <CardHeader>
            <CardTitle>Write Your Review</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Button
                    key={star}
                    variant="ghost"
                    size="sm"
                    className="p-1"
                    onClick={() => setNewReview({ ...newReview, rating: star })}
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= newReview.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'
                      }`}
                    />
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Review Title</label>
              <input
                type="text"
                value={newReview.title}
                onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                className="w-full p-2 border rounded-lg"
                placeholder="Give your review a title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Your Review</label>
              <Textarea
                value={newReview.content}
                onChange={(e) => setNewReview({ ...newReview, content: e.target.value })}
                placeholder="Share your experience with this product"
                rows={4}
              />
            </div>

            <div className="flex gap-3">
              <Button onClick={handleSubmitReview} className="bg-pokemom-purple hover:bg-purple-700">
                Submit Review
              </Button>
              <Button variant="outline" onClick={() => setShowReviewForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      <div className="space-y-6">
        {reviews.map((review) => (
          <Card key={review.id}>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Avatar>
                  <AvatarImage src={review.avatar} />
                  <AvatarFallback>{review.name.charAt(0)}</AvatarFallback>
                </Avatar>
                
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    <h4 className="font-semibold">{review.name}</h4>
                    {review.verified && (
                      <Badge variant="secondary" className="text-green-600 border-green-600">
                        <Verified className="h-3 w-3 mr-1" />
                        Verified Purchase
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {renderStars(review.rating)}
                    <span className="text-sm text-gray-600">{review.date}</span>
                  </div>
                  
                  <h5 className="font-medium">{review.title}</h5>
                  <p className="text-gray-700">{review.content}</p>
                  
                  {review.images && (
                    <div className="flex gap-2 mt-3">
                      {review.images.map((image, index) => (
                        <img
                          key={index}
                          src={image}
                          alt="Review"
                          className="w-16 h-16 object-cover rounded-lg border"
                        />
                      ))}
                    </div>
                  )}
                  
                  <div className="flex items-center gap-4 pt-2">
                    <span className="text-sm text-gray-600">Was this helpful?</span>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" className="h-8">
                        <ThumbsUp className="h-4 w-4 mr-1" />
                        {review.helpful}
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8">
                        <ThumbsDown className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}