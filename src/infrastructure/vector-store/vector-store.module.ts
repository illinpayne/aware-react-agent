import { Module } from '@nestjs/common';
import { QdrantVectorStoreAdapter } from './adapters/qdrant-vector-store.adapter';
import { VectorStorePort } from '../../common/abstractions/vector-store.port';
import { ConfigService } from '@nestjs/config';
import { AiEmbeddingProvider } from '@/common/abstractions/ai-embedding-provider.port';
import { AiProviderModule } from '../ai-provider/ai-provider.module';

@Module({
  imports: [AiProviderModule],
  providers: [
    {
      provide: VectorStorePort,
      inject: [ConfigService, AiEmbeddingProvider],
      useFactory: (config: ConfigService, embeddingProvider: AiEmbeddingProvider) => {
        return new QdrantVectorStoreAdapter(config, embeddingProvider)
      },
    },
  ],
  exports: [VectorStorePort]
})
export class VectorStoreModule {}
