import { Module } from '@nestjs/common';
import { LogsService } from './logs.service';
import { LogsController } from './logs.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Logs } from './entities/logs.entity';

@Module({
  providers: [LogsService],
  controllers: [LogsController],
  imports: [TypeOrmModule.forFeature([Logs])],
})
export class LogsModule {}
