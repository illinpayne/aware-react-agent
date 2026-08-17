import { Document } from '@langchain/core/documents';
import { QdrantVectorStore } from '@langchain/qdrant';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { VectorStorePort } from '../../../common/abstractions/vector-store.port';
import { ConfigService } from '@nestjs/config';
import { AiEmbeddingProvider } from '@/common/abstractions/ai-embedding-provider.port';
import { QdrantClient } from '@qdrant/js-client-rest';

@Injectable()
export class QdrantVectorStoreAdapter implements VectorStorePort, OnModuleInit {
  private readonly logger = new Logger(QdrantVectorStoreAdapter.name);
  private qdrantClient!: QdrantClient;

  public constructor(private readonly config: ConfigService, private readonly embeddingProvider: AiEmbeddingProvider) { }

  async onModuleInit() {
    this.logger.log('Initializing Qdrant Vector Store...');
    
    const qdrantURL = this.config.getOrThrow<string>('VECTOR_DB_HOST')

    this.qdrantClient = new QdrantClient({
      url: qdrantURL,
    });
  }

  async search(collectionName: string, query: string, numResults: number): Promise<string> {
    const store = this.getStoreForCollection(collectionName);
    const results = await store.similaritySearch(query, numResults);
    return results.map((r) => r.pageContent).join('\n\n');
  }

  async addDocuments(collectionName: string,documents: Document<Record<string, any>>[]): Promise<void> {
    const store = this.getStoreForCollection(collectionName);
    await store.addDocuments(documents);
  }

  private getStoreForCollection(collectionName: string): QdrantVectorStore {
    return new QdrantVectorStore(this.embeddingProvider.embedding, {
      client: this.qdrantClient,
      collectionName: collectionName,
    });
  }
}