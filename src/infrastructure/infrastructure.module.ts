import { Module } from "@nestjs/common";
import { AiProviderModule } from "./ai-provider/ai-provider.module";
import { VectorStoreModule } from "./vector-store/vector-store.module";
import { MemoryCheckpointModule } from './memory-checkpoint/memory-checkpoint.module';

@Module({
  imports: [VectorStoreModule, AiProviderModule, MemoryCheckpointModule]
})
export class InfrastructureModule {}