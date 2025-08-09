import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/useAuth';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  needsHumanSupport?: boolean;
}

interface ChatResponse {
  message: ChatMessage;
  sessionId: string;
}

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [sessionId, setSessionId] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  // Generate session ID on first open
  useEffect(() => {
    if (isOpen && !sessionId) {
      const newSessionId = `chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      setSessionId(newSessionId);
    }
  }, [isOpen, sessionId]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load existing chat session
  const { data: existingSession } = useQuery({
    queryKey: ['/api/chat/session', sessionId],
    enabled: !!sessionId && isOpen,
    retry: false,
  });

  useEffect(() => {
    if (existingSession && 'messages' in existingSession && Array.isArray(existingSession.messages)) {
      setMessages(existingSession.messages);
    }
  }, [existingSession]);

  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string): Promise<ChatResponse> => {
      const response = await apiRequest('POST', '/api/chat/message', {
        sessionId,
        message: messageText,
        customerEmail: user && 'email' in user ? user.email : undefined
      });
      return response.json();
    },
    onSuccess: (data) => {
      // Add both user message and AI response
      setMessages(prev => [
        ...prev,
        {
          id: `user_${Date.now()}`,
          role: 'user',
          content: message,
          timestamp: new Date().toISOString()
        },
        data.message
      ]);
      setMessage('');
    },
    onError: (error) => {
      console.error('Chat error:', error);
      setMessages(prev => [
        ...prev,
        {
          id: `user_${Date.now()}`,
          role: 'user',
          content: message,
          timestamp: new Date().toISOString()
        },
        {
          id: `error_${Date.now()}`,
          role: 'assistant',
          content: "I'm sorry, I'm having trouble connecting right now. Please try again or email us at help@thedendrop.com",
          timestamp: new Date().toISOString()
        }
      ]);
      setMessage('');
    }
  });

  const handleSendMessage = () => {
    if (!message.trim() || sendMessageMutation.isPending) return;
    sendMessageMutation.mutate(message);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-purple-600 hover:bg-purple-700 shadow-lg z-50"
        size="icon"
      >
        <MessageCircle className="h-6 w-6 text-white" />
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-6 right-6 w-80 h-96 shadow-2xl z-50 flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-purple-600 text-white rounded-t-lg">
        <CardTitle className="text-sm font-medium">Pokémom Support</CardTitle>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(false)}
          className="h-6 w-6 text-white hover:bg-purple-700"
        >
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0">
        <ScrollArea className="flex-1 p-4">
          {messages.length === 0 && (
            <div className="text-center py-4 text-gray-500">
              <Bot className="h-8 w-8 mx-auto mb-2 text-purple-400" />
              <p className="text-sm">Hi! I'm here to help with any questions about your Pokémom orders or products.</p>
            </div>
          )}
          
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`mb-4 flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex items-start space-x-2 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                  msg.role === 'user' ? 'bg-blue-500' : 'bg-purple-500'
                }`}>
                  {msg.role === 'user' ? 
                    <User className="h-3 w-3 text-white" /> : 
                    <Bot className="h-3 w-3 text-white" />
                  }
                </div>
                <div className={`rounded-lg p-3 text-sm ${
                  msg.role === 'user' 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-900'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  {msg.needsHumanSupport && (
                    <p className="text-xs mt-2 opacity-75 border-t pt-2">
                      🔔 This conversation has been flagged for human support
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {sendMessageMutation.isPending && (
            <div className="flex justify-start mb-4">
              <div className="flex items-start space-x-2 max-w-[80%]">
                <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center bg-purple-500">
                  <Bot className="h-3 w-3 text-white" />
                </div>
                <div className="rounded-lg p-3 text-sm bg-gray-100 text-gray-900">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </ScrollArea>

        <div className="border-t p-4">
          <div className="flex space-x-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              disabled={sendMessageMutation.isPending}
              className="flex-1"
            />
            <Button 
              onClick={handleSendMessage}
              disabled={!message.trim() || sendMessageMutation.isPending}
              size="icon"
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-2 text-center">
            Powered by AI • For urgent issues: help@thedendrop.com
          </p>
        </div>
      </CardContent>
    </Card>
  );
}