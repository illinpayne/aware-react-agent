import { AiProvider } from '@/common/abstractions/ai-provider.port';
import { ChatOpenAI } from '@langchain/openai';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LmStudioAiProvider implements AiProvider {
  public readonly model!: ChatOpenAI;
  
  public constructor(private readonly config: ConfigService) {
    const aiUrl = config.getOrThrow<string>('AI_BASE_URL');
    const aiModel = config.getOrThrow<string>('AI_MODEL');
    const aiApiKey = config.getOrThrow<string>('AI_API_KEY');

    this.model = new ChatOpenAI({
      model: aiModel,
      apiKey: aiApiKey,
      temperature: 0.2,
      streaming: true,
      configuration: {
        baseURL: aiUrl,
      },
    });
  }
};