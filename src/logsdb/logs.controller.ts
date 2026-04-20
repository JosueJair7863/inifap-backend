import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { CrLogDto } from './dtos/logs.dto';
import { LogsService } from './logs.service';
import { Request } from 'express';
import { Roles_validos } from 'src/interfaces/roles_validos.enum';
import { Auth } from 'src/auth/decorators/auth.decorator';
@Controller('logs')
export class LogsController {
  constructor(private readonly logsService: LogsService) {}
  @Get()
  @Auth(
    Roles_validos.admin,
    Roles_validos.consulta,
    Roles_validos.curador,
    Roles_validos.tecnico,
  )
  async getLogs() {
    return await this.logsService.getLogs();
  }

  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  @Post('crear')
  async crearLog(@Body() logDto: CrLogDto, @Req() req: Request) {
    const ip = req.socket.remoteAddress;
    return await this.logsService.crLog(logDto, ip);
  }
}
