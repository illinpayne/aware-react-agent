import { Module } from '@nestjs/common';
import { PresentationController } from './presentation.controller';
import { AgentModule } from '@/core/agent/agent.module';
import { VectorStoreModule } from '@/infrastructure/vector-store/vector-store.module';

@Module({
  imports: [AgentModule, VectorStoreModule],
  controllers: [PresentationController],
})
export class PresentationModule {}
