import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { HistorialMantenimientoService } from './historial-mantenimiento.service';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { Roles_validos } from 'src/interfaces/roles_validos.enum';
import { CrHistMantDto } from './dtos/cr-hm.dto';
import { UpHistMantDto } from './dtos/up-hm.dto';

@UseInterceptors(ClassSerializerInterceptor)
@Controller('historial-mantenimiento')
export class HistorialMantenimientoController {
  constructor(
    private readonly histMantService: HistorialMantenimientoService,
  ) {}

  /**
   * Ruta: historial-mantenimiento/
   * Enviroment: enviromment.ApiIP + enviroment.ApiGetHistMant
   * API REST: GET
   * Permisos: Todos los usuarios
   * @returns Retorna todos los registros en historial_mantenimientos
   */
  @Get()
  @Auth(
    Roles_validos.admin,
    Roles_validos.curador,
    Roles_validos.tecnico,
    Roles_validos.consulta,
  )
  async getHistMant() {
    return await this.histMantService.getHistorial();
  }

  /**
   * Ruta: historial-mantenimiento/registrar     + body
   * Enviroment: enviromment.ApiIP + enviroment.ApiCrearHistMant, body: histMantDto
   * API REST: POST
   * Permisos: Administrador, curador y técnico
   * @returns Realiza un registro en la tabla de historial_mantenimiento
   */
  @Post('registrar')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async crHistMant(@Body() histMantDto: CrHistMantDto) {
    return await this.histMantService.crHistMant(histMantDto);
  }

  /**
   * Ruta: historial-mantenimiento/actualizar/:id_criop    + body
   * Ejemplo: historial-mantenimiento/actualizar/2    + body
   * Enviroment: enviromment.ApiIP + enviroment.ApActualizarHistMant + id_mantenimiento, body: HistMantDto
   * API REST: PATCH
   * Permisos: Administrador y curador
   * @returns Actualiza un registro en la tabla de historial_mantenimiento
   */
  @Patch('actualizar/:id_mantenimiento')
  @Auth(Roles_validos.admin, Roles_validos.curador)
  async upHistMant(
    @Param('id_mantenimiento', ParseIntPipe) id_mantenimiento: number,
    histMantDto: UpHistMantDto,
  ) {
    return await this.histMantService.upHistMant(id_mantenimiento, histMantDto);
  }
}
