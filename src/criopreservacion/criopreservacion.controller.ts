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
import { CriopreservacionService } from './criopreservacion.service';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { Roles_validos } from 'src/interfaces/roles_validos.enum';
import { CrCrioDto } from './dtos/cr-criopreservacion.dto';
import { UpCrioDto } from './dtos/up-criopreservacion.dto';

@UseInterceptors(ClassSerializerInterceptor)
@Controller('criopreservacion')
export class CriopreservacionController {
  constructor(private readonly criopService: CriopreservacionService) {}

  /**
   * Ruta: criopreservacion/
   * Enviroment: enviromment.ApiIP + enviroment.ApiGetCriopreservacion
   * API REST: GET
   * Permisos: Todos los usuarios
   * @returns Retorna todos los registros en criopreservacion
   */
  @Get()
  @Auth(
    Roles_validos.admin,
    Roles_validos.consulta,
    Roles_validos.curador,
    Roles_validos.tecnico,
  )
  async getCriopreservacion() {
    return await this.criopService.getCriop();
  }

  /**
   * Ruta: criopreservacion/:id_criop
   * Ejemplo: criopreservacion/2
   * Enviroment: enviromment.ApiIP + enviroment.ApiGetOneCriopreservacion + id_criop
   * API REST: GET
   * Permisos: Todos los usuarios
   * @returns Retorna un registro específico en criopreservacion
   */
  @Get('/:id_criop')
  @Auth(
    Roles_validos.admin,
    Roles_validos.consulta,
    Roles_validos.curador,
    Roles_validos.tecnico,
  )
  async getOneCriopreservacion(
    @Param('id_criop', ParseIntPipe) id_criop: number,
  ) {
    return await this.criopService.getOneCriop(id_criop);
  }

  /**
   * Ruta: criopreservacion/registrar     + body
   * Enviroment: enviromment.ApiIP + enviroment.ApiCrearCriopreservacion, body: CriopDto
   * API REST: POST
   * Permisos: Administrador, curador y técnico
   * @returns Realiza un registro en la tabla de criopreservacion
   */
  @Post('registrar')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async crearCriop(@Body() criopDto: CrCrioDto) {
    return await this.criopService.crearCrioPreservacion(criopDto);
  }
  /**
   * Ruta: criopreservacion/registroMasivo     + body
   * Enviroment: enviromment.ApiIP + enviroment.ApiRegistroMasivoCriopreservacion, body: CriopDto
   * API REST: POST
   * Permisos: Administrador, curador y técnico
   * @returns Realiza registros en la tabla de criopreservacion
   */
  @Post('registroMasivo')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async crearCriopMasivos(@Body() criopDto: CrCrioDto[]) {
    return await this.criopService.registroMasivoCriopreservacion(criopDto);
  }

  /**
   * Ruta: criopreservacion/mantenimiento/:id_criop
   * Ejemplo: criopreservacion/mantenimiento/4
   * API REST: PATCH
   * Permisos: Admin, curador, tecnico
   * @param id_criop Llave primaria del registro en criopreservacion a actualizar
   * @param UpCrPlDto  CrCortoPlazoDto (estructura del dto en el front)
   * @returns Registro en la tabla de criopreservacion actualizado como mantenimiento
   */
  @Patch('mantenimiento/:id_criop')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async mantenimiento(
    @Param('id_criop', ParseIntPipe) id_criop: number,
    @Body() criopDto: UpCrioDto,
  ) {
    return await this.criopService.mantenimiento(id_criop, criopDto);
  }

  /**
   * Ruta: criopreservacion/actualizar/:id_criop    + body
   * Ejemplo: criopreservacion/actualizar/2    + body
   * Enviroment: enviromment.ApiIP + enviroment.ApActualizarCriopreservacion + id_criop, body: CrioDto
   * API REST: PATCH
   * Permisos: Administrador y curador
   * @returns Actualiza un registro en la tabla de criopreservacion
   */
  @Patch('actualizar/:id_criop')
  @Auth(Roles_validos.admin, Roles_validos.curador)
  async upCriop(
    @Param('id_criop', ParseIntPipe) id_criop: number,
    @Body() criopDto: UpCrioDto,
  ) {
    return await this.criopService.upCriop(id_criop, criopDto);
  }

  /**
   * Ruta: criopreservacion/des-reac/:id_criop
   * Ejemplo: criopreservacion/des-reac/1
   * Enviroment: enviromment.ApiIP + enviroment.ApiDesReacCriopreservacion, {} //Agregar un body vacío para patch
   * API REST: PATCH
   * Permisos: Administrador y curador
   * @returns Desactiva o reactiva un registro en criopreservacion
   */
  @Patch('des-reac/:id_criop')
  @Auth(Roles_validos.admin, Roles_validos.curador)
  async des_reacCriop(@Param('id_criop', ParseIntPipe) id_criop: number) {
    return await this.criopService.des_reactCriop(id_criop);
  }
}
