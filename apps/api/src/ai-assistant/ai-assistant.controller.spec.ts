import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HttpException } from '@nestjs/common';
import { AiAssistantController } from './ai-assistant.controller.js';
import { AiAssistantService } from './ai-assistant.service.js';

test('allows ten requests and rejects the eleventh', async () => {
  let calls = 0;

  const service = {
    async chat() {
      calls += 1;

      return {
        reply: 'Test response',
        model: 'test',
        mode: 'live' as const,
      };
    },
  } as AiAssistantService;

  const controller = new AiAssistantController(service);

  const ip = 'test-rate-limit-6k3e';

  for (let i = 0; i < 10; i += 1) {
    const result = await controller.chat(
      { message: 'Hello' },
      ip,
    );

    assert.equal(result.reply, 'Test response');
  }

  await assert.rejects(
    controller.chat({ message: 'Hello' }, ip),
    (error: unknown) =>
      error instanceof HttpException &&
      error.getStatus() === 429,
  );

  assert.equal(calls, 10);
});