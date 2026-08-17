import { Module } from '@nestjs/common';
import { AgentToolsModule } from './tools/agent-tools/agent-tools.module';
import { ConfigModule } from '@nestjs/config';
import { InfrastructureModule } from './infrastructure/infrastructure.module';
import { AgentModule } from './core/agent/agent.module';
import { PresentationModule } from './presentation/presentation.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), InfrastructureModule, AgentToolsModule, AgentModule, PresentationModule],
})
export class AppModule {}
