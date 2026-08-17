import { VectorStorePort } from '@/common/abstractions/vector-store.port';
import { tool } from '@langchain/core/tools';
import { interrupt } from '@langchain/langgraph';
import { Injectable, Logger } from '@nestjs/common';
import z from 'zod';

@Injectable()
export class AgentToolsService {
	private readonly logger = new Logger(AgentToolsService.name);

	public constructor(
		private readonly vectorStore: VectorStorePort
	) {}

	private similarSearch() {	
		return tool(
			async ({ collection, query, num_results }) => {
				this.logger.debug('Calling tool search_knowledge_base with', {
					collection,
					query,
					num_results
				});
				const response = await this.vectorStore.search(collection, query, num_results); 
				this.logger.debug("Found: ", response)
				return response;
			},
			{
				name: 'search_knowledge_base',
				description: 'Search highly specialized information only if needed.',
				schema: z.object({
					collection: z.enum(['langgraph-file-db', 'langgraph-basics']).describe('The internal database partition to query'),
					query: z.string().describe('Search query for proprietary internal docs only'),
					num_results: z.number().min(1).max(10).describe('How much documets fetch from database'),
				}),
			}
		);
	}

	private hitlTool() {
		return tool(
			(input) => {
				const userAnswer = interrupt({
					question: input.question,
					options: input.options || [],
				});
				return `The user answered: ${userAnswer}`;
			},
			{
				name: 'ask_user_clarification',
				description: 'CRITICAL: Call this tool ANY TIME you need to ask the user a clarifying question. DO NOT ask questions in standard text.',
				schema: z.object({
				question: z.string().describe('The clarifying question you need to ask the user'),
				options: z.array(z.string()).optional().describe('Optional list of multiple choice options'),
				}),
			}
		);
	}

	public getTools() {	
		return [this.similarSearch(), this.hitlTool()];
	}
}
