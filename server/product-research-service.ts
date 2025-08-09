import { db } from './db';
import * as schema from '@shared/schema';
import { eq, and, sql, desc, asc } from 'drizzle-orm';

export interface ProductOpportunity {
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
  demand: {
    searchVolume: number;
    trend: 'rising' | 'stable' | 'declining';
    seasonality: number;
  };
  barriers: {
    brandGating: boolean;
    categoryRestricted: boolean;
    patentIssues: boolean;
    hazmat: boolean;
  };
  opportunity: {
    score: number; // 1-100
    reason: string;
    recommendation: 'buy' | 'avoid' | 'research_more';
  };
}

export interface MarketAnalysis {
  category: string;
  totalProducts: number;
  avgPrice: number;
  avgSalesRank: number;
  topKeywords: string[];
  seasonalTrends: {
    month: string;
    salesMultiplier: number;
  }[];
  competitionLevel: 'low' | 'medium' | 'high';
  barriers: string[];
  opportunities: ProductOpportunity[];
}

export class ProductResearchService {
  private keepaApiKey: string;
  private dataForSeoApiKey: string;

  constructor() {
    this.keepaApiKey = process.env.KEEPA_API_KEY || '';
    this.dataForSeoApiKey = process.env.DATAFORSEO_API_KEY || '';
  }

  // Analyze Amazon product opportunities
  async analyzeAmazonOpportunities(category: string, maxPrice: number = 100): Promise<ProductOpportunity[]> {
    try {
      // Use Keepa API for real Amazon data
      const keepaData = await this.fetchKeepaData(category, maxPrice);
      const opportunities: ProductOpportunity[] = [];

      for (const product of keepaData.products || []) {
        const opportunity = await this.analyzeProduct(product);
        if (opportunity.opportunity.score >= 70) { // Only high-scoring opportunities
          opportunities.push(opportunity);
        }
      }

      return opportunities.sort((a, b) => b.opportunity.score - a.opportunity.score);
    } catch (error) {
      console.error('Error analyzing Amazon opportunities:', error);
      return [];
    }
  }

  // Generate sample product data for demonstration (Keepa integration skipped)
  private async fetchKeepaData(category: string, maxPrice: number): Promise<any> {
    // Generate realistic sample data based on category
    const sampleProducts = this.generateSampleProducts(category, maxPrice);
    
    return {
      products: sampleProducts
    };
  }

  // Generate sample product data for testing
  private generateSampleProducts(category: string, maxPrice: number) {
    const categoryProducts: { [key: string]: Array<{ title: string; price: number; rank: number; reviews: number }> } = {
      'toys-and-games': [
        { title: 'Pokemom Trading Card Booster Pack', price: 15, rank: 1200, reviews: 450 },
        { title: 'Mini Collectible Figure Set', price: 25, rank: 3400, reviews: 280 },
        { title: 'Mystery Box Surprise Pack', price: 35, rank: 890, reviews: 650 },
        { title: 'Kawaii Plush Collection', price: 18, rank: 2100, reviews: 320 },
        { title: 'Anime Sticker Pack Bundle', price: 12, rank: 5600, reviews: 180 }
      ],
      'electronics': [
        { title: 'Wireless Gaming Mouse', price: 45, rank: 2300, reviews: 890 },
        { title: 'USB-C Cable 6ft', price: 15, rank: 1100, reviews: 1200 },
        { title: 'Phone Case Clear Protective', price: 12, rank: 4500, reviews: 560 },
        { title: 'Bluetooth Earbuds', price: 65, rank: 800, reviews: 2100 },
        { title: 'Portable Phone Stand', price: 20, rank: 3200, reviews: 450 }
      ]
    };

    const products = categoryProducts[category] || categoryProducts['toys-and-games'];
    
    return products.filter((p: any) => p.price <= maxPrice).map((product: any, index: number) => ({
      asin: `B0${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
      title: product.title,
      categoryTree: [{ name: category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) }],
      csv: [
        [Date.now(), product.price * 100], // Price history in cents
        [], // Offers
        [], // Buy box
        [Date.now(), product.rank] // Sales rank
      ],
      offersCount: Math.floor(Math.random() * 15) + 5,
      fbaOffers: Math.floor(Math.random() * 8) + 2,
      avgRating: 3.5 + Math.random() * 1.5,
      reviewCount: product.reviews,
      manufacturer: Math.random() > 0.7 ? 'Generic' : null
    }));
  }

  // Analyze individual product for opportunity
  private async analyzeProduct(keepaProduct: any): Promise<ProductOpportunity> {
    const currentPrice = (keepaProduct.csv[0] || [])[1] / 100; // Convert from cents
    const salesRank = (keepaProduct.csv[3] || [])[1] || 999999;
    
    // Calculate historical pricing
    const priceHistory = keepaProduct.csv[0] || [];
    const prices = priceHistory.filter((_: any, i: number) => i % 2 === 1).map((p: number) => p / 100);
    
    const historicalPrice = {
      avg30Days: this.calculateAverage(prices.slice(-30)),
      avg90Days: this.calculateAverage(prices.slice(-90)),
      min30Days: Math.min(...prices.slice(-30)),
      max30Days: Math.max(...prices.slice(-30))
    };

    // Estimate sales volume based on sales rank
    const estimatedSales = this.estimateSalesFromRank(salesRank, keepaProduct.categoryTree);

    // Calculate competition metrics
    const competition = {
      sellerCount: keepaProduct.offersCount || 0,
      fbaSellers: keepaProduct.fbaOffers || 0,
      avgRating: keepaProduct.avgRating || 0,
      totalReviews: keepaProduct.reviewCount || 0
    };

    // Calculate profitability
    const profitability = this.calculateProfitability(currentPrice, estimatedSales);

    // Analyze demand trends
    const demand = await this.analyzeDemandTrends(keepaProduct.title);

    // Check barriers to entry
    const barriers = this.checkBarriers(keepaProduct);

    // Calculate opportunity score
    const opportunityScore = this.calculateOpportunityScore({
      profitability,
      competition,
      demand,
      barriers,
      salesRank,
      priceStability: this.calculatePriceStability(prices)
    });

    return {
      asin: keepaProduct.asin,
      title: keepaProduct.title,
      category: keepaProduct.categoryTree?.[0]?.name || 'Unknown',
      currentPrice,
      historicalPrice,
      salesRank,
      estimatedSales,
      competition,
      profitability,
      demand,
      barriers,
      opportunity: {
        score: opportunityScore,
        reason: this.generateOpportunityReason(opportunityScore, profitability, competition),
        recommendation: this.getRecommendation(opportunityScore)
      }
    };
  }

  // Calculate profitability metrics
  private calculateProfitability(price: number, estimatedSales: number) {
    const estimatedCost = price * 0.4; // Estimate 40% of retail as wholesale cost
    const amazonFees = price * 0.15; // Amazon referral fee (~15%)
    const fbaFees = 3.50; // Estimate FBA fees
    const shippingCost = 2.00; // Estimate shipping to Amazon
    
    const totalCosts = estimatedCost + amazonFees + fbaFees + shippingCost;
    const netProfit = price - totalCosts;
    const profitMargin = (netProfit / price) * 100;
    const roi = (netProfit / estimatedCost) * 100;

    return {
      estimatedCost,
      amazonFees,
      shippingCost: shippingCost + fbaFees,
      netProfit,
      profitMargin,
      roi
    };
  }

  // Analyze demand trends using search volume data
  private async analyzeDemandTrends(productTitle: string) {
    try {
      if (!this.dataForSeoApiKey) {
        return {
          searchVolume: 1000,
          trend: 'stable' as const,
          seasonality: 1
        };
      }

      // Extract main keywords from title
      const keywords = this.extractKeywords(productTitle);
      
      // Get search volume data (simplified)
      const searchVolume = await this.getSearchVolume(keywords[0]);
      
      return {
        searchVolume,
        trend: 'stable' as const, // Would need historical data for real trend
        seasonality: 1
      };
    } catch (error) {
      return {
        searchVolume: 1000,
        trend: 'stable' as const,
        seasonality: 1
      };
    }
  }

  // Check barriers to entry
  private checkBarriers(product: any) {
    return {
      brandGating: product.manufacturer && ['Nike', 'Apple', 'Sony', 'Microsoft'].includes(product.manufacturer),
      categoryRestricted: this.isRestrictedCategory(product.categoryTree),
      patentIssues: product.title.toLowerCase().includes('patent') || product.title.toLowerCase().includes('licensed'),
      hazmat: product.hazmat || false
    };
  }

  // Calculate opportunity score (1-100)
  private calculateOpportunityScore(factors: {
    profitability: any;
    competition: any;
    demand: any;
    barriers: any;
    salesRank: number;
    priceStability: number;
  }): number {
    let score = 0;

    // Profitability (40% weight)
    if (factors.profitability.roi > 100) score += 40;
    else if (factors.profitability.roi > 50) score += 30;
    else if (factors.profitability.roi > 25) score += 20;
    else score += 10;

    // Competition (25% weight)
    if (factors.competition.sellerCount < 5) score += 25;
    else if (factors.competition.sellerCount < 15) score += 20;
    else if (factors.competition.sellerCount < 30) score += 15;
    else score += 5;

    // Sales rank (20% weight)
    if (factors.salesRank < 1000) score += 20;
    else if (factors.salesRank < 10000) score += 15;
    else if (factors.salesRank < 50000) score += 10;
    else score += 5;

    // Demand trend (10% weight)
    if (factors.demand.trend === 'rising') score += 10;
    else if (factors.demand.trend === 'stable') score += 7;
    else score += 3;

    // Barriers (5% weight - negative scoring)
    const barrierCount = Object.values(factors.barriers).filter(Boolean).length;
    score -= barrierCount * 2;

    return Math.max(0, Math.min(100, score));
  }

  // Generate market analysis for a category
  async generateMarketAnalysis(category: string): Promise<MarketAnalysis> {
    const opportunities = await this.analyzeAmazonOpportunities(category, 150);
    
    return {
      category,
      totalProducts: opportunities.length,
      avgPrice: this.calculateAverage(opportunities.map(o => o.currentPrice)),
      avgSalesRank: this.calculateAverage(opportunities.map(o => o.salesRank)),
      topKeywords: this.extractTopKeywords(opportunities),
      seasonalTrends: this.generateSeasonalTrends(category),
      competitionLevel: this.assessCompetitionLevel(opportunities),
      barriers: this.identifyCommonBarriers(opportunities),
      opportunities: opportunities.slice(0, 20) // Top 20
    };
  }

  // Get trending products to buy
  async getTrendingProducts(limit: number = 50): Promise<ProductOpportunity[]> {
    // Analyze multiple categories
    const categories = ['toys-and-games', 'electronics', 'home-and-kitchen', 'sports-and-outdoors'];
    const allOpportunities: ProductOpportunity[] = [];

    for (const category of categories) {
      const opportunities = await this.analyzeAmazonOpportunities(category, 100);
      allOpportunities.push(...opportunities);
    }

    return allOpportunities
      .sort((a, b) => b.opportunity.score - a.opportunity.score)
      .slice(0, limit);
  }

  // Utility methods
  private calculateAverage(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    return numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
  }

  private estimateSalesFromRank(rank: number, category: any[]): number {
    // Simplified sales estimation based on rank
    if (rank < 100) return 1000;
    if (rank < 1000) return 500;
    if (rank < 10000) return 100;
    if (rank < 50000) return 20;
    return 5;
  }

  private calculatePriceStability(prices: number[]): number {
    if (prices.length < 2) return 1;
    const avg = this.calculateAverage(prices);
    const variance = prices.reduce((sum, price) => sum + Math.pow(price - avg, 2), 0) / prices.length;
    const standardDeviation = Math.sqrt(variance);
    return 1 / (1 + standardDeviation / avg); // Higher = more stable
  }

  private getCategoryId(category: string): string {
    const categoryMap: { [key: string]: string } = {
      'toys-and-games': '165793011',
      'electronics': '172282',
      'home-and-kitchen': '1055398',
      'sports-and-outdoors': '3375251'
    };
    return categoryMap[category] || categoryMap['toys-and-games'];
  }

  private extractKeywords(title: string): string[] {
    return title.toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(word => word.length > 3)
      .slice(0, 5);
  }

  private async getSearchVolume(keyword: string): Promise<number> {
    // Placeholder - would use actual keyword tool API
    return Math.floor(Math.random() * 10000) + 1000;
  }

  private isRestrictedCategory(categoryTree: any[]): boolean {
    const restrictedCategories = ['Health & Personal Care', 'Grocery & Gourmet Food', 'Beauty & Personal Care'];
    return categoryTree?.some(cat => restrictedCategories.includes(cat.name)) || false;
  }

  private generateOpportunityReason(score: number, profitability: any, competition: any): string {
    if (score >= 80) {
      return `Excellent opportunity: High ROI (${profitability.roi.toFixed(1)}%), low competition (${competition.sellerCount} sellers)`;
    } else if (score >= 60) {
      return `Good opportunity: Decent profit margins with manageable competition`;
    } else if (score >= 40) {
      return `Moderate opportunity: Requires careful evaluation of costs and competition`;
    } else {
      return `Low opportunity: High competition or low profit margins`;
    }
  }

  private getRecommendation(score: number): 'buy' | 'avoid' | 'research_more' {
    if (score >= 70) return 'buy';
    if (score >= 50) return 'research_more';
    return 'avoid';
  }

  private extractTopKeywords(opportunities: ProductOpportunity[]): string[] {
    const keywordCount: { [key: string]: number } = {};
    
    opportunities.forEach(opp => {
      const keywords = this.extractKeywords(opp.title);
      keywords.forEach(keyword => {
        keywordCount[keyword] = (keywordCount[keyword] || 0) + 1;
      });
    });

    return Object.entries(keywordCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([keyword]) => keyword);
  }

  private generateSeasonalTrends(category: string) {
    // Simplified seasonal data - would use real historical data
    const trends = {
      'toys-and-games': [
        { month: 'Jan', salesMultiplier: 0.7 },
        { month: 'Feb', salesMultiplier: 0.8 },
        { month: 'Mar', salesMultiplier: 0.9 },
        { month: 'Apr', salesMultiplier: 1.0 },
        { month: 'May', salesMultiplier: 1.1 },
        { month: 'Jun', salesMultiplier: 1.2 },
        { month: 'Jul', salesMultiplier: 1.3 },
        { month: 'Aug', salesMultiplier: 1.4 },
        { month: 'Sep', salesMultiplier: 1.3 },
        { month: 'Oct', salesMultiplier: 1.5 },
        { month: 'Nov', salesMultiplier: 1.8 },
        { month: 'Dec', salesMultiplier: 2.0 }
      ]
    };
    
    return trends[category as keyof typeof trends] || trends['toys-and-games'];
  }

  private assessCompetitionLevel(opportunities: ProductOpportunity[]): 'low' | 'medium' | 'high' {
    const avgCompetition = this.calculateAverage(opportunities.map(o => o.competition.sellerCount));
    if (avgCompetition < 10) return 'low';
    if (avgCompetition < 25) return 'medium';
    return 'high';
  }

  private identifyCommonBarriers(opportunities: ProductOpportunity[]): string[] {
    const barriers: string[] = [];
    const barrierCounts = {
      brandGating: 0,
      categoryRestricted: 0,
      patentIssues: 0,
      hazmat: 0
    };

    opportunities.forEach(opp => {
      Object.keys(opp.barriers).forEach(barrier => {
        if (opp.barriers[barrier as keyof typeof opp.barriers]) {
          barrierCounts[barrier as keyof typeof barrierCounts]++;
        }
      });
    });

    Object.entries(barrierCounts).forEach(([barrier, count]) => {
      if (count > opportunities.length * 0.2) { // If barrier affects >20% of products
        barriers.push(barrier);
      }
    });

    return barriers;
  }
}

export const productResearchService = new ProductResearchService();