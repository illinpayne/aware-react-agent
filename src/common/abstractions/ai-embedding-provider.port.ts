import { OpenAIEmbeddings } from "@langchain/openai";

export abstract class AiEmbeddingProvider {
	abstract embedding: OpenAIEmbeddings;
}