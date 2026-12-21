export type LanguageMode = 'en' | 'te' | 'auto';
export type AppView = 'chat' | 'images' | 'videos' | 'commands' | 'blueprint';
export type AssistantMode = 'general' | 'code' | 'polish';
export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface MessageAttachment {
  id: string;
  name: string;
  mimeType: string;
  data: string; // base64 for binary or UTF-8 string for text
  previewUrl?: string;
  isText?: boolean;
}

export interface GeneratedMedia {
  type: 'image' | 'video';
  url: string;
  prompt: string;
  aspectRatio: string;
  duration?: string;
  createdAt: number;
}

export interface SavedContact {
  id: string;
  name: string;
  aliases: string[];
  phone: string;
}

export interface CustomAppShortcut {
  id: string;
  name: string;
  aliases: string[];
  url: string;
}

export interface CommandAction {
  kind: 'open_app' | 'whatsapp_message' | 'call' | 'sms' | 'search';
  label: string;
  targetName: string;
  url: string;
  fallbackAppUrl?: string;
  contactName?: string;
  phone?: string;
  message?: string;
  needsContactNumber?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  attachments?: MessageAttachment[];
  media?: GeneratedMedia;
  action?: CommandAction;
  translatedContent?: string;
  error?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface ServerHealth {
  ok: boolean;
  geminiConfigured: boolean;
  sarvamConfigured: boolean;
}
