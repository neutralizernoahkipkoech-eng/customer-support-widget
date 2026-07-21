export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface WidgetConfig {
  businessName: string;
  logo: string;
  welcomeMessage: string;
  systemPrompt: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  faqKnowledge: string;
  suggestedQuestions: string[];
}

export interface ChatState {
  messages: ChatMessage[];
  isOpen: boolean;
  isTyping: boolean;
  error: string | null;
}

export interface AdminState {
  isAuthenticated: boolean;
  config: WidgetConfig;
}

export const DEFAULT_CONFIG: WidgetConfig = {
  businessName: 'Customer Support',
  logo: '',
  welcomeMessage: 'Hello! How can I help you today?',
  systemPrompt: 'You are a helpful customer support assistant for [Business Name]. Answer questions based on the provided knowledge base. Be friendly, professional, and concise.',
  primaryColor: '#2563eb',
  secondaryColor: '#f3f4f6',
  backgroundColor: '#ffffff',
  faqKnowledge: 'BUSINESS HOURS: [Insert Hours Here]\nCONTACT INFO: [Insert Phone and Email Here]\nSERVICES: [List your services here]\nRETURN POLICY: [Insert policy here]',
  suggestedQuestions: [
    'What services do you offer?',
    'What are your business hours?',
    'How can I contact support?',
    'Do you have pricing information?',
  ],
};