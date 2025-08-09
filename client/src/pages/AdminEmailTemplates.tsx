import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Mail, Edit, Eye, Save, RefreshCw } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  content: string;
  type: string;
  isActive: boolean;
  variables: string[];
}

export default function AdminEmailTemplates() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTemplate, setSelectedTemplate] = useState<string>('order-confirmation');
  const [isEditing, setIsEditing] = useState(false);
  const [previewEmail, setPreviewEmail] = useState('');

  // Redirect if not admin
  if (user && (user as any).email !== 'admin@thedendrop.com') {
    window.location.href = '/';
    return null;
  }

  // Mock email templates - in a real app these would come from the database
  const emailTemplates: EmailTemplate[] = [
    {
      id: 'order-confirmation',
      name: 'Order Confirmation',
      subject: 'Your order #{{orderNumber}} has been confirmed',
      content: `Dear {{customerName}},

Thank you for your order! We're excited to get your Pokémom mystery box and accessories ready for you.

Order Details:
- Order Number: {{orderNumber}}
- Order Total: ${{orderTotal}}
- Items: {{itemsList}}

Shipping Address:
{{shippingAddress}}

Your order will be processed within 1-2 business days, and you'll receive a shipping confirmation email with tracking information once your items are on their way.

Thank you for choosing Den Drop!

Best regards,
The Den Drop Team`,
      type: 'transactional',
      isActive: true,
      variables: ['customerName', 'orderNumber', 'orderTotal', 'itemsList', 'shippingAddress'],
    },
    {
      id: 'shipping-confirmation',
      name: 'Shipping Confirmation',
      subject: 'Your order #{{orderNumber}} has shipped!',
      content: `Hello {{customerName}},

Great news! Your Den Drop order is on its way to you.

Shipping Details:
- Order Number: {{orderNumber}}
- Tracking Number: {{trackingNumber}}
- Carrier: {{shippingCarrier}}
- Estimated Delivery: {{estimatedDelivery}}

You can track your package using the tracking number above on the carrier's website.

Thank you for your patience, and we hope you love your Pokémom goodies!

Best regards,
The Den Drop Team`,
      type: 'transactional',
      isActive: true,
      variables: ['customerName', 'orderNumber', 'trackingNumber', 'shippingCarrier', 'estimatedDelivery'],
    },
    {
      id: 'newsletter',
      name: 'Newsletter Template',
      subject: 'New arrivals and special offers at Den Drop!',
      content: `Hi {{firstName}},

We've got some exciting updates to share with you!

🎁 New Mystery Boxes
Check out our latest Pokémom mystery boxes with exclusive collectibles and surprises.

⭐ Featured Products
- {{featuredProduct1}}
- {{featuredProduct2}}  
- {{featuredProduct3}}

💰 Special Offer
Use code MYSTERY15 for 15% off your next order (valid until {{offerExpiry}}).

[Shop Now Button]

Stay tuned for more exciting releases!

The Den Drop Team

Unsubscribe: {{unsubscribeLink}}`,
      type: 'marketing',
      isActive: true,
      variables: ['firstName', 'featuredProduct1', 'featuredProduct2', 'featuredProduct3', 'offerExpiry', 'unsubscribeLink'],
    },
    {
      id: 'password-reset',
      name: 'Password Reset',
      subject: 'Reset your Den Drop password',
      content: `Hello {{customerName}},

We received a request to reset your password for your Den Drop account.

If you made this request, click the link below to reset your password:
{{resetLink}}

This link will expire in 24 hours for security reasons.

If you didn't request a password reset, please ignore this email. Your password will remain unchanged.

Best regards,
The Den Drop Team`,
      type: 'transactional',
      isActive: true,
      variables: ['customerName', 'resetLink'],
    },
  ];

  const getCurrentTemplate = () => {
    return emailTemplates.find(t => t.id === selectedTemplate) || emailTemplates[0];
  };

  const updateTemplate = useMutation({
    mutationFn: async (template: EmailTemplate) => {
      return await apiRequest('PUT', `/api/admin/email-templates/${template.id}`, template);
    },
    onSuccess: () => {
      toast({
        title: 'Template Updated',
        description: 'Email template has been updated successfully',
      });
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ['/api/admin/email-templates'] });
    },
  });

  const sendTestEmail = useMutation({
    mutationFn: async (templateId: string) => {
      return await apiRequest('POST', `/api/admin/email-templates/${templateId}/test`, {
        recipient: previewEmail,
      });
    },
    onSuccess: () => {
      toast({
        title: 'Test Email Sent',
        description: `Test email sent to ${previewEmail}`,
      });
      setPreviewEmail('');
    },
    onError: () => {
      toast({
        title: 'Send Failed',
        description: 'Failed to send test email. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const currentTemplate = getCurrentTemplate();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Email Templates</h1>
          <p className="text-gray-600">Customize your automated email communications</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Template List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Email Templates
              </CardTitle>
              <CardDescription>Select a template to edit</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {emailTemplates.map((template) => (
                  <div
                    key={template.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedTemplate === template.id
                        ? 'bg-purple-50 border-purple-200'
                        : 'hover:bg-gray-50'
                    }`}
                    onClick={() => {
                      setSelectedTemplate(template.id);
                      setIsEditing(false);
                    }}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium">{template.name}</p>
                        <p className="text-sm text-gray-500 capitalize">{template.type}</p>
                      </div>
                      <Switch
                        checked={template.isActive}
                        size="sm"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Template Editor */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>{currentTemplate.name}</CardTitle>
                    <CardDescription>
                      {isEditing ? 'Editing template' : 'Template preview'}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setIsEditing(!isEditing)}
                    >
                      {isEditing ? <Eye className="h-4 w-4" /> : <Edit className="h-4 w-4" />}
                      {isEditing ? 'Preview' : 'Edit'}
                    </Button>
                    {isEditing && (
                      <Button
                        onClick={() => updateTemplate.mutate(currentTemplate)}
                        disabled={updateTemplate.isPending}
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="content" className="w-full">
                  <TabsList>
                    <TabsTrigger value="content">Content</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                    <TabsTrigger value="preview">Test</TabsTrigger>
                  </TabsList>

                  <TabsContent value="content" className="space-y-4">
                    <div>
                      <Label>Subject Line</Label>
                      {isEditing ? (
                        <Input
                          value={currentTemplate.subject}
                          onChange={(e) => {
                            // In a real app, this would update the template state
                          }}
                          className="mt-1"
                          autoComplete="off"
                        />
                      ) : (
                        <div className="mt-1 p-3 bg-gray-50 rounded border">
                          {currentTemplate.subject}
                        </div>
                      )}
                    </div>

                    <div>
                      <Label>Email Content</Label>
                      {isEditing ? (
                        <Textarea
                          value={currentTemplate.content}
                          onChange={(e) => {
                            // In a real app, this would update the template state
                          }}
                          rows={12}
                          className="mt-1 font-mono text-sm"
                        />
                      ) : (
                        <div className="mt-1 p-4 bg-gray-50 rounded border whitespace-pre-wrap text-sm">
                          {currentTemplate.content}
                        </div>
                      )}
                    </div>

                    <div>
                      <Label>Available Variables</Label>
                      <div className="mt-1 flex flex-wrap gap-2">
                        {currentTemplate.variables.map((variable) => (
                          <code
                            key={variable}
                            className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm"
                          >
                            {`{{${variable}}}`}
                          </code>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="settings" className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Template Name</Label>
                        <Input
                          value={currentTemplate.name}
                          disabled={!isEditing}
                          className="mt-1"
                          autoComplete="off"
                        />
                      </div>
                      <div>
                        <Label>Template Type</Label>
                        <Select
                          value={currentTemplate.type}
                          disabled={!isEditing}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="transactional">Transactional</SelectItem>
                            <SelectItem value="marketing">Marketing</SelectItem>
                            <SelectItem value="system">System</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Active Template</Label>
                        <p className="text-sm text-gray-500">
                          Enable this template for automatic sending
                        </p>
                      </div>
                      <Switch
                        checked={currentTemplate.isActive}
                        disabled={!isEditing}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="preview" className="space-y-4">
                    <div>
                      <Label>Send Test Email</Label>
                      <p className="text-sm text-gray-500 mb-3">
                        Send a test email to verify the template appearance
                      </p>
                      <div className="flex gap-2">
                        <Input
                          type="email"
                          placeholder="test@example.com"
                          value={previewEmail}
                          onChange={(e) => setPreviewEmail(e.target.value)}
                          className="flex-1"
                          autoComplete="email"
                        />
                        <Button
                          onClick={() => sendTestEmail.mutate(currentTemplate.id)}
                          disabled={!previewEmail || sendTestEmail.isPending}
                        >
                          {sendTestEmail.isPending ? (
                            <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                          ) : (
                            <Mail className="h-4 w-4 mr-2" />
                          )}
                          Send Test
                        </Button>
                      </div>
                    </div>

                    <div className="border rounded p-4 bg-white">
                      <h3 className="font-medium mb-2">Preview with Sample Data</h3>
                      <div className="space-y-2 text-sm">
                        <div><strong>To:</strong> {previewEmail || 'customer@example.com'}</div>
                        <div><strong>Subject:</strong> {currentTemplate.subject.replace(/\{\{(\w+)\}\}/g, 'SAMPLE_$1')}</div>
                        <div className="pt-2 border-t">
                          <div className="whitespace-pre-wrap">
                            {currentTemplate.content.replace(/\{\{(\w+)\}\}/g, 'SAMPLE_$1')}
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}