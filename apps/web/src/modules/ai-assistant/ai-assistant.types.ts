export type ChatRole = 'user' | 'assistant';

export type ChatMessage = {
  id: number;
  role: ChatRole;
  content: string;
  createdAt: string;
  mode?: 'live' | 'fallback';
  fallbackReason?: 'quota_exhausted' | 'provider_unavailable' | 'not_configured';
};

export type SuggestedPrompt = {
  label: string;
  prompt: string;
};