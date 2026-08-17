import { Document } from '@langchain/core/documents';

export abstract class VectorStorePort {
  abstract search(collectionName: string, query: string, numResults: number): Promise<string>;
  abstract addDocuments(collectionName: string, documents: Document<Record<string, any>>[]): Promise<void>;
}