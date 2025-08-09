import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  TrendingUp, 
  DollarSign, 
  Target, 
  ShoppingCart, 
  BarChart3, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Search,
  Filter,
  Star,
  Package,
  Users,
  Loader2
} from 'lucide-react';
import { format } from 'date-fns';

interface ProductOpportunity {
  id: string;
  asin?: string;
  title: string;
  category: string;
  currentPrice: number;
  historicalPrice: {
    avg30Days: number;
    avg90Days: number;
    min30Days: number;
    max30Days: number;
  };
  salesRank: number;
  estimatedSales: number;
  competition: {
    sellerCount: number;
    fbaSellers: number;
    avgRating: number;
    totalReviews: number;
  };
  profitability: {
    estimatedCost: number;
    amazonFees: number;
    shippingCost: number;
    netProfit: number;
    profitMargin: number;
    roi: number;
  };
  opportunity: {
    score: number;
    reason: string;
    recommendation: 'buy' | 'avoid' | 'research_more';
  };
}

export default function AdminProductResearch() {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState('toys-and-games');
  const [maxPrice, setMaxPrice] = useState(100);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Get trending product opportunities
  const { data: opportunities, isLoading: opportunitiesLoading, refetch: refetchOpportunities } = useQuery({
    queryKey: ['/api/product-research/opportunities', selectedCategory, maxPrice],
    enabled: false, // Manual trigger
  });

  // Get market analysis
  const { data: marketAnalysis, isLoading: analysisLoading } = useQuery({
    queryKey: ['/api/product-research/market-analysis', selectedCategory],
    enabled: false, // Manual trigger
  });

  // Analyze opportunities mutation
  const analyzeOpportunitiesMutation = useMutation({
    mutationFn: async ({ category, maxPrice }: { category: string; maxPrice: number }) => {
      setIsAnalyzing(true);
      return await apiRequest('POST', '/api/product-research/analyze', { category, maxPrice });
    },
    onSuccess: (data) => {
      setIsAnalyzing(false);
      toast({
        title: 'Analysis Complete',
        description: `Found ${data.opportunities?.length || 0} product opportunities`,
      });
      refetchOpportunities();
    },
    onError: (error) => {
      setIsAnalyzing(false);
      toast({
        title: 'Analysis Failed',
        description: 'Failed to analyze product opportunities. Check your API keys.',
        variant: 'destructive',
      });
    },
  });

  // Track product mutation
  const trackProductMutation = useMutation({
    mutationFn: async (opportunityId: string) => {
      return await apiRequest('POST', `/api/product-research/track/${opportunityId}`);
    },
    onSuccess: () => {
      toast({
        title: 'Product Tracked',
        description: 'Product added to tracking list',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/product-research'] });
    },
  });

  const handleAnalyze = () => {
    analyzeOpportunitiesMutation.mutate({ category: selectedCategory, maxPrice });
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case 'buy': return 'bg-green-100 text-green-800 border-green-200';
      case 'research_more': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'avoid': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const filteredOpportunities = opportunities?.filter((opp: ProductOpportunity) => 
    opp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    opp.category.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Product Research</h1>
          <p className="text-muted-foreground">Find profitable products to sell across marketplaces</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Powered by Keepa & Market Data</p>
        </div>
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            Research Parameters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Category</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="toys-and-games">Toys & Games</SelectItem>
                  <SelectItem value="electronics">Electronics</SelectItem>
                  <SelectItem value="home-and-kitchen">Home & Kitchen</SelectItem>
                  <SelectItem value="sports-and-outdoors">Sports & Outdoors</SelectItem>
                  <SelectItem value="health-and-personal-care">Health & Personal Care</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Max Price ($)</label>
              <Input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                placeholder="100"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Search Products</label>
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search opportunities..."
              />
            </div>
            <div className="flex items-end">
              <Button 
                onClick={handleAnalyze} 
                disabled={isAnalyzing}
                className="w-full"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Analyze Market
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="opportunities" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="opportunities">Product Opportunities</TabsTrigger>
          <TabsTrigger value="market">Market Analysis</TabsTrigger>
          <TabsTrigger value="tracked">Tracked Products</TabsTrigger>
        </TabsList>

        <TabsContent value="opportunities" className="space-y-4">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium">Total Opportunities</span>
                </div>
                <p className="text-2xl font-bold mt-1">{filteredOpportunities.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium">Buy Recommendations</span>
                </div>
                <p className="text-2xl font-bold mt-1">
                  {filteredOpportunities.filter(o => o.opportunity?.recommendation === 'buy').length}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium">Avg ROI</span>
                </div>
                <p className="text-2xl font-bold mt-1">
                  {filteredOpportunities.length > 0 
                    ? Math.round(filteredOpportunities.reduce((sum, o) => sum + (o.profitability?.roi || 0), 0) / filteredOpportunities.length)
                    : 0}%
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium">High Score (80+)</span>
                </div>
                <p className="text-2xl font-bold mt-1">
                  {filteredOpportunities.filter(o => (o.opportunity?.score || 0) >= 80).length}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Opportunities List */}
          <div className="grid grid-cols-1 gap-4">
            {opportunitiesLoading ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                  <p>Loading opportunities...</p>
                </CardContent>
              </Card>
            ) : filteredOpportunities.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Opportunities Found</h3>
                  <p className="text-muted-foreground mb-4">
                    Click "Analyze Market" to find profitable products in your selected category.
                  </p>
                  <Button onClick={handleAnalyze} disabled={isAnalyzing}>
                    {isAnalyzing ? 'Analyzing...' : 'Start Analysis'}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              filteredOpportunities.map((opportunity: ProductOpportunity) => (
                <Card key={opportunity.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      {/* Product Info */}
                      <div className="lg:col-span-4">
                        <div className="flex items-start gap-3">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg mb-1 line-clamp-2">
                              {opportunity.title}
                            </h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              {opportunity.category} • Rank #{opportunity.salesRank?.toLocaleString()}
                            </p>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline">${opportunity.currentPrice}</Badge>
                              {opportunity.asin && (
                                <Badge variant="secondary" className="text-xs">
                                  ASIN: {opportunity.asin}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Competition */}
                      <div className="lg:col-span-2">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm">{opportunity.competition?.sellerCount || 0} sellers</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Package className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm">{opportunity.competition?.fbaSellers || 0} FBA</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Star className="w-4 h-4 text-yellow-500" />
                            <span className="text-sm">{opportunity.competition?.avgRating || 0}/5</span>
                          </div>
                        </div>
                      </div>

                      {/* Profitability */}
                      <div className="lg:col-span-3">
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span>Cost:</span>
                            <span>${opportunity.profitability?.estimatedCost?.toFixed(2) || '0.00'}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Fees:</span>
                            <span>${(opportunity.profitability?.amazonFees + opportunity.profitability?.shippingCost)?.toFixed(2) || '0.00'}</span>
                          </div>
                          <div className="flex justify-between text-sm font-semibold text-green-600">
                            <span>Profit:</span>
                            <span>${opportunity.profitability?.netProfit?.toFixed(2) || '0.00'}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>ROI:</span>
                            <span className="font-semibold">{opportunity.profitability?.roi?.toFixed(1) || 0}%</span>
                          </div>
                        </div>
                      </div>

                      {/* Score & Actions */}
                      <div className="lg:col-span-3">
                        <div className="flex flex-col items-end gap-3">
                          <div className="text-center">
                            <div className={`text-3xl font-bold ${getScoreColor(opportunity.opportunity?.score || 0)}`}>
                              {opportunity.opportunity?.score || 0}
                            </div>
                            <div className="text-xs text-muted-foreground">Score</div>
                          </div>
                          <Badge 
                            className={getRecommendationColor(opportunity.opportunity?.recommendation || 'avoid')}
                          >
                            {opportunity.opportunity?.recommendation?.replace('_', ' ').toUpperCase() || 'AVOID'}
                          </Badge>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => trackProductMutation.mutate(opportunity.id)}
                            disabled={trackProductMutation.isPending}
                          >
                            <Target className="w-4 h-4 mr-1" />
                            Track
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Opportunity Reason */}
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm text-muted-foreground">
                        <strong>Analysis:</strong> {opportunity.opportunity?.reason || 'No analysis available'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="market" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Market Analysis Coming Soon</CardTitle>
              <CardDescription>
                Comprehensive market insights and trends for {selectedCategory}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Feature in Development</AlertTitle>
                <AlertDescription>
                  Market analysis dashboard will show category trends, seasonal patterns, and competitive landscape.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tracked" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Tracked Products</CardTitle>
              <CardDescription>
                Monitor price changes and opportunities for your selected products
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Feature in Development</AlertTitle>
                <AlertDescription>
                  Track price changes, rank movements, and competitor updates for your selected opportunities.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}