import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Mail, Send, Users, Eye, Save, Upload, Image } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';

interface Subscriber {
  id: string;
  email: string;
  name?: string;
  isActive: boolean;
  subscribedAt: string;
}

interface Newsletter {
  subject: string;
  content: string;
  recipients: string[];
  scheduledFor?: string;
  template: string;
}

export default function AdminSendNewsletter() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newsletter, setNewsletter] = useState<Newsletter>({
    subject: '',
    content: '',
    recipients: [],
    template: 'custom',
  });
  const [previewMode, setPreviewMode] = useState(false);
  const [selectAll, setSelectAll] = useState(false);

  // Redirect if not admin
  if (user && (user as any).email !== 'admin@thedendrop.com') {
    window.location.href = '/';
    return null;
  }

  const { data: subscribers = [], isLoading } = useQuery<Subscriber[]>({
    queryKey: ['/api/admin/subscribers'],
    retry: false,
  });

  const sendNewsletter = useMutation({
    mutationFn: async (newsletterData: Newsletter) => {
      return await apiRequest('POST', '/api/admin/send-newsletter', newsletterData);
    },
    onSuccess: (data: any) => {
      toast({
        title: 'Newsletter Sent!',
        description: `Newsletter sent to ${data.sentCount} subscribers`,
      });
      // Reset form
      setNewsletter({
        subject: '',
        content: '',
        recipients: [],
        template: 'custom',
      });
      setSelectAll(false);
    },
    onError: () => {
      toast({
        title: 'Send Failed',
        description: 'Failed to send newsletter. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const activeSubscribers = subscribers.filter(s => s.isActive);

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
    if (checked) {
      setNewsletter({
        ...newsletter,
        recipients: activeSubscribers.map(s => s.email),
      });
    } else {
      setNewsletter({
        ...newsletter,
        recipients: [],
      });
    }
  };

  const toggleRecipient = (email: string) => {
    const currentRecipients = newsletter.recipients;
    if (currentRecipients.includes(email)) {
      setNewsletter({
        ...newsletter,
        recipients: currentRecipients.filter(r => r !== email),
      });
    } else {
      setNewsletter({
        ...newsletter,
        recipients: [...currentRecipients, email],
      });
    }
  };

  const loadTemplate = (templateType: string) => {
    const templates = {
      welcome: {
        subject: 'Welcome to Den Drop - Your Pokémom Adventure Awaits! 🎁',
        content: `Hi there!

Welcome to the Den Drop family! We're thrilled to have you join our community of Pokémom trainers and mystery box enthusiasts.

🎁 What to Expect:
- Exclusive Pokémom mystery boxes with rare collectibles
- First access to new product launches
- Special subscriber-only discounts and promotions
- Fun surprises and limited edition items

💰 Special Welcome Offer:
Use code WELCOME15 for 15% off your first order!

Keep an eye out for our weekly newsletters with the latest arrivals, community highlights, and special offers.

Happy collecting!
The Den Drop Team`
      },
      promotional: {
        subject: 'Flash Sale: 25% Off All Mystery Boxes This Weekend! ⚡',
        content: `Don't miss out!

This weekend only, get 25% off ALL Pokémom mystery boxes and accessories!

🔥 Featured Deals:
- Mystery Box Supreme: $34.99 → $26.24
- Mini Mystery Box: $9.99 → $7.49  
- School Day Pack: $19.99 → $14.99

⏰ Sale ends Sunday at midnight - don't wait!

Use code FLASH25 at checkout.

[Shop Now]

Limited quantities available. First come, first served!

The Den Drop Team`
      },
      custom: {
        subject: '',
        content: ''
      }
    };

    const template = templates[templateType as keyof typeof templates];
    setNewsletter({
      ...newsletter,
      subject: template.subject,
      content: template.content,
      template: templateType,
    });
  };

  const canSend = newsletter.subject && newsletter.content && newsletter.recipients.length > 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Send Newsletter</h1>
          <p className="text-gray-600">Create and send newsletters to your subscribers</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Newsletter Composer */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Mail className="h-5 w-5" />
                      Newsletter Composer
                    </CardTitle>
                    <CardDescription>Create your newsletter content</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setPreviewMode(!previewMode)}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      {previewMode ? 'Edit' : 'Preview'}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {!previewMode ? (
                  <>
                    {/* Template Selection */}
                    <div>
                      <Label>Template</Label>
                      <Select
                        value={newsletter.template}
                        onValueChange={(value) => {
                          setNewsletter({ ...newsletter, template: value });
                          if (value !== 'custom') {
                            loadTemplate(value);
                          }
                        }}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="custom">Custom Newsletter</SelectItem>
                          <SelectItem value="welcome">Welcome Template</SelectItem>
                          <SelectItem value="promotional">Promotional Template</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Subject Line */}
                    <div>
                      <Label>Subject Line</Label>
                      <Input
                        value={newsletter.subject}
                        onChange={(e) => setNewsletter({ ...newsletter, subject: e.target.value })}
                        placeholder="Enter email subject..."
                        className="mt-1"
                        autoComplete="off"
                      />
                    </div>

                    {/* Email Content */}
                    <div>
                      <Label>Email Content</Label>
                      <Textarea
                        value={newsletter.content}
                        onChange={(e) => setNewsletter({ ...newsletter, content: e.target.value })}
                        placeholder="Write your newsletter content here..."
                        rows={12}
                        className="mt-1"
                      />
                      <p className="text-sm text-gray-500 mt-2">
                        Tip: Use {{firstName}} for personalization and keep it concise for better engagement.
                      </p>
                    </div>

                    {/* Media Upload */}
                    <div>
                      <Label>Attachments (Optional)</Label>
                      <div className="mt-1 border-2 border-dashed border-gray-300 rounded-lg p-6">
                        <div className="text-center">
                          <Image className="mx-auto h-12 w-12 text-gray-400" />
                          <div className="mt-4">
                            <Button variant="outline" size="sm">
                              <Upload className="h-4 w-4 mr-2" />
                              Upload Images
                            </Button>
                          </div>
                          <p className="text-sm text-gray-500 mt-2">PNG, JPG up to 5MB</p>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  /* Preview Mode */
                  <div className="border rounded-lg p-6 bg-white">
                    <div className="border-b pb-4 mb-4">
                      <div className="text-sm text-gray-600">
                        <strong>To:</strong> {newsletter.recipients.length} subscribers
                      </div>
                      <div className="text-sm text-gray-600">
                        <strong>Subject:</strong> {newsletter.subject}
                      </div>
                    </div>
                    <div className="whitespace-pre-wrap">
                      {newsletter.content}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recipients and Send */}
          <div className="space-y-6">
            {/* Recipients */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Recipients
                </CardTitle>
                <CardDescription>
                  Select subscribers to receive this newsletter
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="select-all"
                        checked={selectAll}
                        onCheckedChange={handleSelectAll}
                      />
                      <Label htmlFor="select-all">Select All Active ({activeSubscribers.length})</Label>
                    </div>
                    <Badge variant="outline">
                      {newsletter.recipients.length} selected
                    </Badge>
                  </div>

                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {activeSubscribers.map((subscriber) => (
                      <div
                        key={subscriber.id}
                        className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded"
                      >
                        <Checkbox
                          checked={newsletter.recipients.includes(subscriber.email)}
                          onCheckedChange={() => toggleRecipient(subscriber.email)}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {subscriber.name || 'No name'}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {subscriber.email}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {activeSubscribers.length === 0 && (
                    <div className="text-center py-8">
                      <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">No active subscribers</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Send Newsletter */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Send className="h-5 w-5" />
                  Send Newsletter
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <h4 className="font-medium text-blue-900">Ready to Send</h4>
                    <p className="text-sm text-blue-700">
                      Newsletter will be sent to {newsletter.recipients.length} subscribers
                    </p>
                  </div>

                  <Button
                    onClick={() => sendNewsletter.mutate(newsletter)}
                    disabled={!canSend || sendNewsletter.isPending}
                    className="w-full"
                    size="lg"
                  >
                    {sendNewsletter.isPending ? (
                      <>
                        <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Send Newsletter
                      </>
                    )}
                  </Button>

                  {!canSend && (
                    <div className="text-sm text-red-600">
                      {!newsletter.subject && '• Subject line required'}
                      {!newsletter.content && '• Email content required'}
                      {newsletter.recipients.length === 0 && '• Select at least one recipient'}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Newsletter Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Total Subscribers:</span>
                    <span className="font-medium">{subscribers.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Subscribers:</span>
                    <span className="font-medium">{activeSubscribers.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Selected:</span>
                    <span className="font-medium">{newsletter.recipients.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}