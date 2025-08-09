import { useQuery } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Loader2, Mail, Download, Users, UserCheck, UserX, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { apiRequest } from '@/lib/queryClient';

interface Subscriber {
  id: string;
  email: string;
  name: string | null;
  isActive: boolean;
  subscribedAt: Date;
  unsubscribedAt: Date | null;
}

export default function AdminSubscribers() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [exportLoading, setExportLoading] = useState(false);

  const { data: subscribers, isLoading, refetch } = useQuery<Subscriber[]>({
    queryKey: ['/api/admin/subscribers'],
    enabled: !!user,
  });

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && (!user || user.email !== 'admin@thedendrop.com')) {
      window.location.href = '/';
    }
  }, [user, authLoading]);

  const handleExportCSV = () => {
    if (!subscribers) return;
    
    setExportLoading(true);
    
    const csvContent = [
      ['Email', 'Name', 'Status', 'Subscribed Date', 'Unsubscribed Date'],
      ...subscribers.map(sub => [
        sub.email,
        sub.name || '',
        sub.isActive ? 'Active' : 'Inactive',
        format(new Date(sub.subscribedAt), 'yyyy-MM-dd HH:mm'),
        sub.unsubscribedAt ? format(new Date(sub.unsubscribedAt), 'yyyy-MM-dd HH:mm') : ''
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscribers-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    setExportLoading(false);
    toast({
      title: 'Export Complete',
      description: 'Subscribers list has been downloaded as CSV.',
    });
  };

  const handleSendNewsletter = async () => {
    const activeSubscribers = subscribers?.filter(s => s.isActive) || [];
    if (activeSubscribers.length === 0) {
      toast({
        title: 'No Active Subscribers',
        description: 'There are no active subscribers to send newsletters to.',
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'Email Feature',
      description: `Ready to send to ${activeSubscribers.length} active subscribers. Configure SendGrid API key to enable email sending.`,
    });
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-pokemom-purple" />
      </div>
    );
  }

  if (!user || user.email !== 'admin@thedendrop.com') {
    return null;
  }

  const filteredSubscribers = subscribers?.filter(sub =>
    sub.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (sub.name && sub.name.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

  const activeCount = subscribers?.filter(s => s.isActive).length || 0;
  const totalCount = subscribers?.length || 0;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Newsletter Subscribers</h1>
        <p className="text-gray-600">Manage your email subscribers and send newsletters</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Subscribers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscribers</CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{activeCount}</div>
            <p className="text-xs text-muted-foreground">
              {totalCount > 0 ? `${((activeCount / totalCount) * 100).toFixed(1)}% of total` : '0%'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unsubscribed</CardTitle>
            <UserX className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{totalCount - activeCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Actions Bar */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Actions</CardTitle>
          <CardDescription>Manage and communicate with your subscribers</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <Input
            placeholder="Search subscribers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
          <Button
            onClick={handleSendNewsletter}
            className="bg-pokemom-purple hover:bg-purple-700"
          >
            <Mail className="mr-2 h-4 w-4" />
            Send Newsletter
          </Button>
          <Button
            variant="outline"
            onClick={handleExportCSV}
            disabled={exportLoading}
          >
            {exportLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Export CSV
          </Button>
        </CardContent>
      </Card>

      {/* Subscribers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Subscriber List</CardTitle>
          <CardDescription>
            {filteredSubscribers.length} {filteredSubscribers.length === 1 ? 'subscriber' : 'subscribers'} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableCaption>Newsletter subscriber list</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Subscribed Date</TableHead>
                <TableHead>Unsubscribed Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSubscribers.map((subscriber) => (
                <TableRow key={subscriber.id}>
                  <TableCell className="font-medium">{subscriber.email}</TableCell>
                  <TableCell>{subscriber.name || '-'}</TableCell>
                  <TableCell>
                    {subscriber.isActive ? (
                      <Badge className="bg-green-100 text-green-800">Active</Badge>
                    ) : (
                      <Badge variant="secondary">Inactive</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-gray-400" />
                      {format(new Date(subscriber.subscribedAt), 'MMM dd, yyyy')}
                    </div>
                  </TableCell>
                  <TableCell>
                    {subscriber.unsubscribedAt ? (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-gray-400" />
                        {format(new Date(subscriber.unsubscribedAt), 'MMM dd, yyyy')}
                      </div>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredSubscribers.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No subscribers found
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}