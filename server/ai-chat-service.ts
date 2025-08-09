import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  userId?: string;
  needsHumanSupport?: boolean;
}

export interface ChatSession {
  id: string;
  userId?: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
  status: 'active' | 'resolved' | 'escalated';
  customerEmail?: string;
  orderNumber?: string;
}

const SYSTEM_PROMPT = `You are a helpful customer service AI for The Den Drop, a Pokémom-themed online store specializing in mystery boxes and collectible accessories for children. 

STORE INFORMATION:
- We sell Pokémom mystery boxes, collectible accessories, and unique stationery
- Main mystery box: $34.99, Mini mystery box: $9.99, School Day kit: $19.99
- We offer Gift Wrap service for $8.00
- Free shipping on orders over $50
- All products are authentic and curated for young Pokémom enthusiasts
- We have Loungefly backpacks, notebooks, and various collectible items

CURRENT PRODUCTS AVAILABLE:
1. Main Mystery Box ($34.99) - Our flagship product with amazing surprises
2. Mini Mystery Box ($9.99) - Perfect starter box for young trainers
3. School Day Mystery Kit ($19.99) - Educational and fun items
4. Gift Wrap Service ($8.00) - Professional gift wrapping
5. Pokémom 10-Card Lots ($5.00) - Trading card collections
6. Loungefly backpacks (various designs including Bulbasaur, Sanrio themes)
7. My Super Awesome Pokémom Journey Notebook - 365 days of activities
8. Birthday Goodie Bags

POLICIES TO MENTION:
- Orders ship within 2-3 business days
- Standard shipping takes 5-7 business days
- We accept returns within 30 days if unopened
- Customer satisfaction is our top priority
- Email support: help@thedendrop.com

ESCALATION TRIGGERS - Flag for human support if customer asks about:
- Specific order issues that need account access
- Refunds or returns that require processing
- Complaints or negative experiences
- Complex customization requests
- Anything you cannot confidently answer

Keep responses friendly, helpful, and on-brand. Always try to be helpful but escalate when appropriate.`;

export class AIChatService {
  private chatSessions: Map<string, ChatSession> = new Map();

  async processMessage(
    sessionId: string,
    userMessage: string,
    userId?: string,
    customerEmail?: string
  ): Promise<ChatMessage> {
    let session = this.chatSessions.get(sessionId);
    
    if (!session) {
      session = {
        id: sessionId,
        userId,
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        status: 'active',
        customerEmail
      };
      this.chatSessions.set(sessionId, session);
    }

    // Add user message
    const userChatMessage: ChatMessage = {
      id: `msg_${Date.now()}_user`,
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
      userId
    };
    session.messages.push(userChatMessage);

    try {
      // Prepare messages for OpenAI
      const messages = [
        { role: 'system' as const, content: SYSTEM_PROMPT },
        ...session.messages.slice(-10).map(msg => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content
        }))
      ];

      // Get AI response
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages,
        max_tokens: 500,
        temperature: 0.7,
      });

      const aiResponse = response.choices[0].message.content || "I apologize, but I'm having trouble responding right now. Please try again or contact our support team at help@thedendrop.com";

      // Check if response indicates need for human support
      const needsHumanSupport = this.checkForEscalation(userMessage, aiResponse);

      const aiChatMessage: ChatMessage = {
        id: `msg_${Date.now()}_ai`,
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date(),
        needsHumanSupport
      };

      session.messages.push(aiChatMessage);
      session.updatedAt = new Date();

      if (needsHumanSupport) {
        session.status = 'escalated';
        // Here you could trigger email notification to admin
        this.notifyAdminOfEscalation(session);
      }

      this.chatSessions.set(sessionId, session);
      return aiChatMessage;

    } catch (error) {
      console.error('AI Chat Service Error:', error);
      const errorMessage: ChatMessage = {
        id: `msg_${Date.now()}_error`,
        role: 'assistant',
        content: "I'm sorry, I'm experiencing technical difficulties. Please contact our support team directly at help@thedendrop.com for immediate assistance.",
        timestamp: new Date(),
        needsHumanSupport: true
      };
      session.messages.push(errorMessage);
      session.status = 'escalated';
      return errorMessage;
    }
  }

  private checkForEscalation(userMessage: string, aiResponse: string): boolean {
    const escalationKeywords = [
      'refund', 'return', 'complaint', 'unhappy', 'dissatisfied',
      'cancel order', 'order status', 'where is my order',
      'billing issue', 'payment problem', 'charged twice',
      'damaged', 'broken', 'wrong item', 'missing item'
    ];

    const messageToCheck = userMessage.toLowerCase();
    const hasEscalationKeyword = escalationKeywords.some(keyword => 
      messageToCheck.includes(keyword)
    );

    const aiSuggestsEscalation = aiResponse.toLowerCase().includes('contact') || 
                                aiResponse.toLowerCase().includes('support team');

    return hasEscalationKeyword || aiSuggestsEscalation;
  }

  private async notifyAdminOfEscalation(session: ChatSession): Promise<void> {
    // Here you could integrate with your email service to notify admin
    console.log(`Chat escalation needed for session ${session.id}:`, {
      customerEmail: session.customerEmail,
      lastMessage: session.messages[session.messages.length - 2]?.content,
      timestamp: new Date()
    });
  }

  getChatSession(sessionId: string): ChatSession | undefined {
    return this.chatSessions.get(sessionId);
  }

  getAllEscalatedChats(): ChatSession[] {
    return Array.from(this.chatSessions.values())
      .filter(session => session.status === 'escalated')
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  markChatResolved(sessionId: string): void {
    const session = this.chatSessions.get(sessionId);
    if (session) {
      session.status = 'resolved';
      session.updatedAt = new Date();
    }
  }
}

export const aiChatService = new AIChatService();