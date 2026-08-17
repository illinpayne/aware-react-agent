import { Module } from '@nestjs/common';
import { AgentService } from './agent.service';
import { AgentToolsModule } from '@/tools/agent-tools/agent-tools.module';
import { AiProviderModule } from '@/infrastructure/ai-provider/ai-provider.module';
import { MemoryCheckpointModule } from '@/infrastructure/memory-checkpoint/memory-checkpoint.module';

@Module({
  imports: [AiProviderModule, AgentToolsModule, MemoryCheckpointModule],
  providers: [AgentService],
  exports: [AgentService],
})
export class AgentModule {}
