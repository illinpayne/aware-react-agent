import { Module } from '@nestjs/common';
import { AgentToolsService } from './agent-tools.service';
import { VectorStoreModule } from '@/infrastructure/vector-store/vector-store.module';

@Module({
  imports: [VectorStoreModule],
  providers: [AgentToolsService],
  exports: [AgentToolsService]
})
export class AgentToolsModule {}
