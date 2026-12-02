import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Ip,
  Post,
  HttpException,
} from '@nestjs/common';
import { AiAssistantService } from './ai-assistant.service.js';
import { ChatRequestDto } from './chat-request.dto.js';

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 10;
const MAX_ENTRIES = 10_000;

const attempts = new Map<string, {
  count: number;
  resetAt: number;
}>();

@Controller('ai-assistant')
export class AiAssistantController {
  constructor(
    private readonly service: AiAssistantService,
  ) {}

  @Post('chat')
  @HttpCode(HttpStatus.OK)
  async chat(
    @Body() body: ChatRequestDto,
    @Ip() ip: string,
  ) {
    const now = Date.now();
    const key = ip || 'unknown';

    let entry = attempts.get(key);

    if (!entry || entry.resetAt <= now) {
      entry = {
        count: 0,
        resetAt: now + WINDOW_MS,
      };
    }

    entry.count += 1;
    attempts.set(key, entry);

    if (attempts.size > MAX_ENTRIES) {
      for (const [address, value] of attempts) {
        if (value.resetAt <= now) {
          attempts.delete(address);
        }
      }

      if (attempts.size > MAX_ENTRIES) {
        attempts.clear();
      }
    }

    if (entry.count > MAX_REQUESTS) {
      throw new HttpException(
        'Too many AI requests. Please try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return this.service.chat(body);
  }
}