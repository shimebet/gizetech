import 'reflect-metadata';
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { BadGatewayException, BadRequestException } from '@nestjs/common';
import { AiAssistantService } from './ai-assistant.service.js';

const originalFetch = globalThis.fetch;
const originalKey = process.env.OPENAI_API_KEY;
const originalModel = process.env.OPENAI_MODEL;
afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = originalKey;
  if (originalModel === undefined) delete process.env.OPENAI_MODEL;
  else process.env.OPENAI_MODEL = originalModel;
});

test('rejects empty messages', async () => {
  await assert.rejects(new AiAssistantService().chat({ message: '   ' }), BadRequestException);
});

test('returns labeled local guidance without provider configuration', async () => {
  delete process.env.OPENAI_API_KEY;
  const result = await new AiAssistantService().chat({ message: 'training courses' });
  assert.equal(result.mode, 'fallback');
  if (result.mode !== 'fallback') throw new Error('Expected fallback');
  assert.equal(result.reason, 'not_configured');
  assert.match(result.reply, /Predefined guidance/);
  assert.match(result.reply, /\/training/);
});

test('returns live response and preserves message history', async () => {
  process.env.OPENAI_API_KEY = 'test-key';
  process.env.OPENAI_MODEL = 'test-model';
  let requestBody: unknown;
  globalThis.fetch = async (_input, init) => {
    requestBody = JSON.parse(String(init?.body));
    return new Response(JSON.stringify({ choices: [{ message: { content: ' Hello from Gize Tech ' } }] }), { status: 200 });
  };
  const result = await new AiAssistantService().chat({ message: 'Hello', history: [{ role: 'assistant', content: 'Welcome' }] });
  assert.deepEqual(result, { reply: 'Hello from Gize Tech', model: 'test-model', mode: 'live' });
  const payload = requestBody as { model: string; messages: Array<{ role: string }> };
  assert.equal(payload.model, 'test-model');
  assert.equal(payload.messages[0]?.role, 'system');
  assert.equal(payload.messages[1]?.role, 'assistant');
  assert.equal(payload.messages[2]?.role, 'user');
});

test('falls back for confirmed exhausted quota', async () => {
  process.env.OPENAI_API_KEY = 'test-key';
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { type: 'insufficient_quota', code: 'credit_balance_exhausted' } }), { status: 429 });
  const result = await new AiAssistantService().chat({ message: 'What is Gize Tech?' });
  assert.equal(result.mode, 'fallback');
  if (result.mode !== 'fallback') throw new Error('Expected fallback');
  assert.equal(result.reason, 'quota_exhausted');
  assert.match(result.reply, /Predefined guidance/);
});

test('does not disguise ordinary rate limiting as quota exhaustion', async () => {
  process.env.OPENAI_API_KEY = 'test-key';
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { type: 'rate_limit_error' } }), { status: 429 });
  await assert.rejects(new AiAssistantService().chat({ message: 'Hello' }), BadGatewayException);
});

test('does not disguise authentication failures as fallback', async () => {
  process.env.OPENAI_API_KEY = 'test-key';
  globalThis.fetch = async () => new Response('{}', { status: 401 });
  await assert.rejects(new AiAssistantService().chat({ message: 'Hello' }), BadGatewayException);
});

test('falls back for network failures', async () => {
  process.env.OPENAI_API_KEY = 'test-key';
  globalThis.fetch = async () => { throw new Error('Network unavailable'); };
  const result = await new AiAssistantService().chat({ message: 'news' });
  assert.equal(result.mode, 'fallback');
  if (result.mode !== 'fallback') throw new Error('Expected fallback');
  assert.equal(result.reason, 'provider_unavailable');
});

test('falls back for provider HTTP 500', async () => {
  process.env.OPENAI_API_KEY = 'test-key';
  globalThis.fetch = async () => new Response('{}', { status: 500 });
  const result = await new AiAssistantService().chat({ message: 'news' });
  assert.equal(result.mode, 'fallback');
});

test('rejects invalid provider JSON', async () => {
  process.env.OPENAI_API_KEY = 'test-key';
  globalThis.fetch = async () => new Response('invalid-json', { status: 200 });
  await assert.rejects(new AiAssistantService().chat({ message: 'Hello' }), BadGatewayException);
});

test('rejects empty provider responses', async () => {
  process.env.OPENAI_API_KEY = 'test-key';
  globalThis.fetch = async () => new Response(JSON.stringify({ choices: [{ message: { content: '' } }] }), { status: 200 });
  await assert.rejects(new AiAssistantService().chat({ message: 'Hello' }), BadGatewayException);
});