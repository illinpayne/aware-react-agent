import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RedisCheckpointService } from './redis-checkpoint.service';

@Module({
  imports: [ConfigModule],
  providers: [RedisCheckpointService],
  exports: [RedisCheckpointService],
})
export class MemoryCheckpointModule {}
