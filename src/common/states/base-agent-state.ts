import { BaseMessage } from "langchain";

export interface AgentState {
  messages: BaseMessage[];
}