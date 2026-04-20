import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Logs } from './entities/logs.entity';
import { Repository } from 'typeorm';
import { CrLogDto } from './dtos/logs.dto';

@Injectable()
export class LogsService {
  private readonly logger = new Logger(LogsService.name);
  constructor(
    @InjectRepository(Logs) private readonly logsRepository: Repository<Logs>,
  ) {}
  async getLogs() {
    try {
      const logsF = await this.logsRepository.find();

      if (logsF.length === 0) {
        throw new HttpException('Logs no encontrados', HttpStatus.NOT_FOUND);
      }
      return logsF;
    } catch (error) {
      this.logger.error('Error al consultar el log', error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Error interno al consultar log',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  async crLog(logDto: CrLogDto, ip: string) {
    try {
      const nLog = { ...logDto, ip };

      const cLog = this.logsRepository.create(nLog);
      const sLog = await this.logsRepository.save(cLog);
      return sLog;
    } catch (error) {
      this.logger.error('Error al crear el log', error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Error interno al crear log',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
