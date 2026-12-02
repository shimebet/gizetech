export type AiChatHistory = { role: 'user' | 'assistant'; content: string };
export type AiChatResponse =
  | { reply: string; model: string; mode: 'live' }
  | { reply: string; model: 'local-guidance'; mode: 'fallback'; reason: 'quota_exhausted' | 'provider_unavailable' | 'not_configured' };

export class AiChatError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'AiChatError';
    this.status = status;
  }
}

export async function sendAiChat(message: string, history: AiChatHistory[], signal?: AbortSignal): Promise<AiChatResponse> {
  let response: Response;
  try {
    response = await fetch('/api/v1/ai-assistant/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history: history.slice(-10) }),
      signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error;
    throw new AiChatError('Cannot connect to the Gize Tech backend.', 0);
  }
  if (!response.ok) {
    const errors: Record<number, string> = {
      400: 'Invalid message. Please check your input.',
      429: 'Too many requests. Please wait one minute.',
      503: 'AI service is unavailable.',
      502: 'The AI provider could not complete the request.',
    };
    throw new AiChatError(errors[response.status] ?? 'The AI service is temporarily unavailable.', response.status);
  }
  let data: unknown;
  try { data = await response.json(); }
  catch { throw new AiChatError('Invalid server response.', 502); }
  if (!data || typeof data !== 'object' || !('reply' in data) || typeof data.reply !== 'string' || !data.reply.trim() || !('mode' in data)) {
    throw new AiChatError('Unexpected AI response format.', 502);
  }
  if (data.mode === 'live' && 'model' in data && typeof data.model === 'string') {
    return { reply: data.reply, model: data.model, mode: 'live' };
  }
  if (data.mode === 'fallback' && 'model' in data && data.model === 'local-guidance' && 'reason' in data &&
      (data.reason === 'quota_exhausted' || data.reason === 'provider_unavailable' || data.reason === 'not_configured')) {
    return { reply: data.reply, model: 'local-guidance', mode: 'fallback', reason: data.reason };
  }
  throw new AiChatError('Unexpected AI response format.', 502);
}