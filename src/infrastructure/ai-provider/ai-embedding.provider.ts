import { AiEmbeddingProvider } from "@/common/abstractions/ai-embedding-provider.port";
import { OpenAIEmbeddings } from "@langchain/openai";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class LmStudioAiEmbeddingProvider implements AiEmbeddingProvider {
  public readonly embedding!: OpenAIEmbeddings;
  
  public constructor(private readonly config: ConfigService) {
    const aiUrl = config.getOrThrow<string>('AI_BASE_URL');
    const aiEmbedding = config.getOrThrow<string>('AI_EMBEDDING');
    const aiApiKey = config.getOrThrow<string>('AI_API_KEY');

    this.embedding = new OpenAIEmbeddings({
      model: aiEmbedding,
      apiKey: aiApiKey,
      configuration: {
        baseURL: aiUrl,
      },
    });
  }
};