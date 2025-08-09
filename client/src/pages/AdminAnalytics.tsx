import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Users, ShoppingCart, DollarSign, Eye, Clock, Globe, Smartphone } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function AdminAnalytics() {
  const { user } = useAuth();

  // Redirect if not admin
  if (user && (user as any).email !== 'admin@thedendrop.com') {
    window.location.href = '/';
    return null;
  }

  // Mock analytics data - in a real app this would come from an analytics service
  const analytics = {
    totalPageViews: 15420,
    uniqueVisitors: 3240,
    bounceRate: 28.5,
    avgSessionDuration: '2m 45s',
    topPages: [
      { page: '/', views: 4520, title: 'Home' },
      { page: '/products', views: 3210, title: 'Products' },
      { page: '/cart', views: 1890, title: 'Cart' },
      { page: '/checkout', views: 890, title: 'Checkout' },
      { page: '/login', views: 650, title: 'Login' },
    ],
    deviceBreakdown: {
      mobile: 68,
      desktop: 25,
      tablet: 7
    },
    topReferrers: [
      { source: 'Google', visitors: 1520, percentage: 47 },
      { source: 'Direct', visitors: 980, percentage: 30 },
      { source: 'Social Media', visitors: 450, percentage: 14 },
      { source: 'Email', visitors: 290, percentage: 9 },
    ],
    conversionFunnel: [
      { step: 'Visitors', count: 3240, percentage: 100 },
      { step: 'Product Views', count: 2180, percentage: 67 },
      { step: 'Cart Additions', count: 890, percentage: 27 },
      { step: 'Checkout Started', count: 420, percentage: 13 },
      { step: 'Orders Completed', count: 180, percentage: 6 },
    ]
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics Dashboard</h1>
          <p className="text-gray-600">Track website performance and user behavior</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Eye className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Page Views</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.totalPageViews.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Unique Visitors</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.uniqueVisitors.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <TrendingUp className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Bounce Rate</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.bounceRate}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Avg Session</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.avgSessionDuration}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Top Pages */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Top Pages
              </CardTitle>
              <CardDescription>Most visited pages on your website</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.topPages.map((page, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{page.title}</p>
                      <p className="text-sm text-gray-500">{page.page}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{page.views.toLocaleString()}</p>
                      <p className="text-sm text-gray-500">views</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Device Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5" />
                Device Breakdown
              </CardTitle>
              <CardDescription>How visitors access your website</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Smartphone className="h-5 w-5 text-blue-600" />
                    <span>Mobile</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${analytics.deviceBreakdown.mobile}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{analytics.deviceBreakdown.mobile}%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-green-600" />
                    <span>Desktop</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${analytics.deviceBreakdown.desktop}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{analytics.deviceBreakdown.desktop}%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-purple-600" />
                    <span>Tablet</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-600 h-2 rounded-full"
                        style={{ width: `${analytics.deviceBreakdown.tablet}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{analytics.deviceBreakdown.tablet}%</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Traffic Sources */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Traffic Sources
              </CardTitle>
              <CardDescription>Where your visitors come from</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.topReferrers.map((referrer, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{referrer.source}</p>
                      <p className="text-sm text-gray-500">{referrer.visitors} visitors</p>
                    </div>
                    <Badge variant="outline">{referrer.percentage}%</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Conversion Funnel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Conversion Funnel
              </CardTitle>
              <CardDescription>Customer journey from visit to purchase</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.conversionFunnel.map((step, index) => (
                  <div key={index} className="relative">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{step.step}</p>
                        <p className="text-sm text-gray-500">{step.count.toLocaleString()} users</p>
                      </div>
                      <Badge variant={index === 0 ? 'default' : 'outline'}>
                        {step.percentage}%
                      </Badge>
                    </div>
                    {index < analytics.conversionFunnel.length - 1 && (
                      <div className="absolute left-1/2 transform -translate-x-1/2 -bottom-2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-300"></div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}