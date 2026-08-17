import { AiProvider } from '@/common/abstractions/ai-provider.port';
import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LmStudioAiProvider } from './ai.provider';
import { AiEmbeddingProvider } from '@/common/abstractions/ai-embedding-provider.port';
import { LmStudioAiEmbeddingProvider } from './ai-embedding.provider';

@Global()
@Module({
 providers: [
	{
		provide: AiProvider,
		inject: [ConfigService],
		useFactory: (config: ConfigService) => {
			return new LmStudioAiProvider(config);
		}
	},
	{
		provide: AiEmbeddingProvider,
		inject: [ConfigService],
		useFactory: (config: ConfigService) => {
			return new LmStudioAiEmbeddingProvider(config);
		}
	},
 ],
 exports: [AiProvider, AiEmbeddingProvider]
})
export class AiProviderModule {}
