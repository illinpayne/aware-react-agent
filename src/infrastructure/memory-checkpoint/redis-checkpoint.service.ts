import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisSaver } from '@langchain/langgraph-checkpoint-redis';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisCheckpointService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisCheckpointService.name);
  private redisClient!: RedisClientType;
  private checkpointer!: RedisSaver;

  public constructor(private configService: ConfigService) {}

  public async onModuleInit() {
    const host = this.configService.get<string>('REDIS_HOST');
    const port = this.configService.get<number>('REDIS_PORT');
    const username = this.configService.get<string>('REDIS_USERNAME');
    const password = this.configService.get<string>('REDIS_PASSWORD');

    this.redisClient = createClient({
      socket: { host, port },
      username,
      password,
    }) as RedisClientType;
    
    this.redisClient.on('error', (err) => this.logger.error('Redis Client Error', err));

    await this.redisClient.connect();
    this.logger.log(`Connected to Redis Checkpointer at ${host}:${port}`);

    this.checkpointer = new RedisSaver(this.redisClient as any);
  }

  public async onModuleDestroy() {
    if (this.redisClient) {
      await this.redisClient.quit();
    }
  }

  public getCheckpoint(): RedisSaver {
    return this.checkpointer;
  }

  public async deleteThread(threadId: string): Promise<void> {
    try {
      const keysToDelete = await this.redisClient.keys(`*${threadId}*`);

      if (keysToDelete.length > 0) {
        await this.redisClient.unlink(keysToDelete);
        this.logger.log(`Successfully deleted ${keysToDelete.length} checkpoint keys for thread: ${threadId}`);
      } else {
        this.logger.log(`No chat history found to delete for thread: ${threadId}`);
      }
    } catch (error) {
      this.logger.error(`Failed to delete thread ${threadId}`, error);
      throw error;
    }
  }
}	