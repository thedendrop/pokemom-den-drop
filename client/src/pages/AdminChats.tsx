import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, CheckCircle, Clock, User, Bot } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/useAuth';
import { useEffect } from 'react';
import { useLocation } from 'wouter';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  needsHumanSupport?: boolean;
}

interface ChatSession {
  id: string;
  userId?: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'resolved' | 'escalated';
  customerEmail?: string;
  orderNumber?: string;
}

export default function AdminChats() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  // Redirect if not admin
  useEffect(() => {
    if (user && 'email' in user && user.email !== 'admin@thedendrop.com') {
      setLocation('/');
    }
  }, [user, setLocation]);

  const { data: escalatedChats, isLoading } = useQuery({
    queryKey: ['/api/admin/escalated-chats'],
    retry: false,
  });

  const resolveChatMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      await apiRequest('POST', `/api/admin/resolve-chat/${sessionId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/escalated-chats'] });
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const chats: ChatSession[] = Array.isArray(escalatedChats) ? escalatedChats : [];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Customer Support Chats</h1>
          <p className="text-gray-600">Manage AI chat escalations that need human attention</p>
        </div>

        {chats.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Escalated Chats</h3>
              <p className="text-gray-600">All customer inquiries are being handled automatically by AI</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {chats.map((chat) => (
              <Card key={chat.id} className="overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">Chat Session</CardTitle>
                      <p className="text-sm text-gray-600 mt-1">
                        {chat.customerEmail && (
                          <span className="mr-4">📧 {chat.customerEmail}</span>
                        )}
                        <span className="mr-4">🕒 {new Date(chat.updatedAt).toLocaleString()}</span>
                        <Badge 
                          variant={chat.status === 'escalated' ? 'destructive' : 'secondary'}
                          className="ml-2"
                        >
                          {chat.status}
                        </Badge>
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      {chat.status === 'escalated' && (
                        <Button
                          onClick={() => resolveChatMutation.mutate(chat.id)}
                          disabled={resolveChatMutation.isPending}
                          size="sm"
                          variant="outline"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Mark Resolved
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="p-0">
                  <ScrollArea className="h-64 p-4">
                    {chat.messages.map((message) => (
                      <div
                        key={message.id}
                        className={`mb-4 flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`flex items-start space-x-2 max-w-[80%] ${
                          message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                        }`}>
                          <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                            message.role === 'user' ? 'bg-blue-500' : 'bg-purple-500'
                          }`}>
                            {message.role === 'user' ? 
                              <User className="h-3 w-3 text-white" /> : 
                              <Bot className="h-3 w-3 text-white" />
                            }
                          </div>
                          <div className={`rounded-lg p-3 text-sm ${
                            message.role === 'user' 
                              ? 'bg-blue-500 text-white' 
                              : 'bg-gray-100 text-gray-900'
                          }`}>
                            <p className="whitespace-pre-wrap">{message.content}</p>
                            {message.needsHumanSupport && (
                              <div className="text-xs mt-2 pt-2 border-t border-red-200 text-red-600">
                                🚨 Flagged for human support
                              </div>
                            )}
                            <p className="text-xs mt-1 opacity-75">
                              {new Date(message.timestamp).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </ScrollArea>
                  
                  <div className="border-t bg-gray-50 p-4">
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>💡 Contact customer at: {chat.customerEmail || 'No email provided'}</span>
                      <span>Session ID: {chat.id}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}