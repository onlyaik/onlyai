export interface Contact {
  id: string;
  name: string;
  avatarColor: string;
  systemPrompt: string;
  createdAt: number;
}

export interface Message {
  id: string;
  contactId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface Settings {
  id: string;
  apiBaseURL: string;
  apiKey: string;
  model: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}