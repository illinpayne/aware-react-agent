import { Injectable, OnModuleInit } from '@nestjs/common';
import { Command, CompiledStateGraph, END } from '@langchain/langgraph';
import {AIMessage, AIMessageChunk, createAgent, HumanMessage, SystemMessage } from "langchain";
import { AiProvider } from '@/common/abstractions/ai-provider.port';
import { AgentToolsService } from '@/tools/agent-tools/agent-tools.service';
import { ConfigService } from '@nestjs/config';
import { RedisCheckpointService } from '@/infrastructure/memory-checkpoint/redis-checkpoint.service';
import { AgentState } from '@/common/states/base-agent-state';
import { CLIENT_RENEG_LIMIT } from 'tls';
import { RemoveMessage } from '@langchain/core/messages';

@Injectable()
export class AgentService implements OnModuleInit {
  private readonly recursiveLimit!: number;
  
  private agent!: CompiledStateGraph<AgentState, any, any>;
  private readonly activeRuns = new Map<string, AbortController>();

  public constructor(
	  private readonly aiProvider: AiProvider,
    private readonly toolsService: AgentToolsService,
    private readonly memoryCheckpoint: RedisCheckpointService,
    private readonly config: ConfigService
  ) {
    this.recursiveLimit = Number(config.getOrThrow<string>('AI_REACT_LIMIT_CALLS'))
  }

  public async onModuleInit() {
    const checkpointer = this.memoryCheckpoint.getCheckpoint();

    const systemPrompt = new SystemMessage(
      `You are Qwen, an AI assistant.` +
      `\nRules for tool usage:` +
      `\n- Call tools ONLY if the user asks specifically about highly specialized information.` +
      `\n- If a tool search returns no relevant results, DO NOT try searching again with different keywords in the same turn.` +
      `\n- If you need clarification from the user, YOU MUST USE THE 'ask_user_clarification' TOOL. DO NOT ask clarifying questions in normal text.` +
      `\n- If by calling tools you haven't got required or similar information, stop calling tools, generate human readable response!`
    );

    this.agent = createAgent({
      model: this.aiProvider.model,
      tools: this.toolsService.getTools(),
      checkpointer,
      systemPrompt,
    }) as unknown as CompiledStateGraph<AgentState, any, any>;
  }

  public async runAgent(threadId: string, prompt: string) {
    const abortController = new AbortController();
    this.activeRuns.set(threadId, abortController);

    const messageId = crypto.randomUUID();

    const config = { configurable: { thread_id: threadId }, recursionLimit: this.recursiveLimit, signal: abortController.signal };
    const humanPrompt = new HumanMessage({
      content: prompt,
      id: messageId 
    });
    const cycleHistory = { messages: [humanPrompt] };

    try {
      await this.agent.invoke(cycleHistory, config);
      return this.evaluateAgentState(config);
    } catch (error: any) {
      if (error.name === 'GraphRecursionError') {
        return { 
          reply: "I'm having trouble processing that request. Could you rephrase your question?" 
        };
      }

      const currentConfig = { configurable: { thread_id: threadId } };
      await this.agent.updateState(currentConfig, {
          messages: [new RemoveMessage({ id: messageId })]
      });
        
      const gracefulReply = "Chat stopped!";       
      return { reply: gracefulReply };
    }
    finally {
      this.activeRuns.delete(threadId);
    }
  }

  public async resumeAgent(threadId: string, answer: string) {
    const abortController = new AbortController();
    this.activeRuns.set(threadId, abortController);

    const config = { 
      configurable: { thread_id: threadId }, 
      recursionLimit: this.recursiveLimit,
      signal: abortController.signal
    };

    try {
      await this.agent.invoke(new Command({ resume: answer }), config);
      return await this.evaluateAgentState(config);
    } catch (error: any) {
      if (error.name === 'GraphRecursionError') {
        return { 
          reply: "I'm having trouble resume the request. Could you rephrase your question?" 
        };
      }
      const gracefulReply = "Chat stopped!";       
      return { reply: gracefulReply };
    }
    finally {
      this.activeRuns.delete(threadId);
    }
  }

  private async evaluateAgentState(config: any) {
    const state = await this.agent.getState(config);
    const activeInterrupts = state.tasks[0]?.interrupts;

    if (activeInterrupts && activeInterrupts.length > 0) {
      const interruptData = activeInterrupts[0].value;
      return {
        status: 'requires_clarification',
        question: interruptData.question,
        options: [...interruptData.options, 'Other (Please specify)'],
      };
    }

    const finalMessage = state.values.messages[state.values.messages.length - 1] as AIMessageChunk;
    return { reply: finalMessage.content, spent: finalMessage.usage_metadata };
  }

  public async clearChatHistory(threadId: string): Promise<boolean> {
    try {
      await this.memoryCheckpoint.deleteThread(threadId);
      return true;
    } catch (error) {
      return false;
    }
  }

  public stopAgent(threadId: string): boolean {
    const controller = this.activeRuns.get(threadId);
    
    if (controller) {
      controller.abort('User stopped the chat');
      this.activeRuns.delete(threadId);
      return true;
    }
    
    return false;
  }
}