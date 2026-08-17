import { ChatOpenAI } from "@langchain/openai";

export abstract class AiProvider {
	abstract model: ChatOpenAI;
}