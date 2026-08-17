import { VectorStorePort } from '@/common/abstractions/vector-store.port';
import { AgentService } from '@/core/agent/agent.service';
import { BadRequestException, Controller, Delete, HttpCode, HttpStatus, Post, Query, Version } from '@nestjs/common';

@Controller('ai')
export class PresentationController {
  public constructor(private readonly agent: AgentService, 
    private readonly vectorDb: VectorStorePort) {}

  @Post('ask')
  @HttpCode(HttpStatus.OK)
  public async askQuestion(@Query('q') question: string, @Query('tId') threadId) {
    if (!question || !threadId) {
      return new BadRequestException('Add question and chat id')
    }
    return await this.agent.runAgent(threadId, question);
  }

  @Post('resume')
  @HttpCode(HttpStatus.OK)
  public async resume(@Query('a') answer: string, @Query('tId') threadId) {
    if (!answer || !threadId) {
      return new BadRequestException('Add answer and chat id')
    }
    return await this.agent.resumeAgent(threadId, answer);
  }

  @Post('stop')
  @HttpCode(HttpStatus.OK)
  public async stop(@Query('tId') threadId) {
    if (!threadId) {
      return new BadRequestException('Add chat id')
    }
    return await this.agent.stopAgent(threadId);
  }

  @Delete('clear-chat')
  @HttpCode(HttpStatus.OK)
  public async clearChat(@Query('tId') threadId) {
    if (!threadId) {
      return new BadRequestException('Add chat id')
    }
    return await this.agent.clearChatHistory(threadId);
  }

  @Post('similar-search')
  @HttpCode(HttpStatus.OK)
  public async similarSearch(@Query('collection') collection: string, @Query('q') query: string, @Query('k') limit: string) {
    return await this.vectorDb.search(collection, query, Number(limit));
  }
}
