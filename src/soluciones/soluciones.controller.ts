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
import { SolucionesService } from './soluciones.service';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { Roles_validos } from 'src/interfaces/roles_validos.enum';
import { CrSolucionDto } from './dtos/cr-solucion.dto';
import { UpSolucionDto } from './dtos/up-solucion.dto';
import { Salidas_reactivo } from './entities/salidas_reactivo.entity';

@UseInterceptors(ClassSerializerInterceptor)
@Controller('soluciones')
export class SolucionesController {
  constructor(private readonly solucionesService: SolucionesService) {}

  /**
   * Ruta: soluciones/
   * Enviroment: enviromment.ApiIP + enviroment.ApiGetSoluciones
   * API REST: GET
   * Permisos: Todos los usuarios
   * @returns Retorna todos los registros en soluciones
   */
  @Get()
  @Auth(
    Roles_validos.admin,
    Roles_validos.consulta,
    Roles_validos.curador,
    Roles_validos.tecnico,
  )
  async getSoluciones() {
    return await this.solucionesService.getSoluciones();
  }

  /**
   * Ruta: soluciones/con_reactivos
   * Enviroment: enviromment.ApiIP + enviroment.ApiGetSolucionConReactivos
   * API REST: GET
   * Permisos: Todos los usuarios
   * @returns Retorna todos los registros en soluciones
   */
  @Get('con_reactivos/:id_solucion')
  @Auth(
    Roles_validos.admin,
    Roles_validos.consulta,
    Roles_validos.curador,
    Roles_validos.tecnico,
  )
  async getSolucionesConReactivos(
    @Param('id_solucion', ParseIntPipe) id_solucion: number,
  ) {
    return await this.solucionesService.getSolucionesConReactivos(id_solucion);
  }

  @Get('salidas_reactivo/:id_solucion')
  @Auth(
    Roles_validos.admin,
    Roles_validos.consulta,
    Roles_validos.curador,
    Roles_validos.tecnico,
  )
  async getSalidasReactivo(
    @Param('id_solucion', ParseIntPipe) id_solucion: number,
  ) {
    return await this.solucionesService.getSalidasReactivo(id_solucion);
  }

  /**
   * Ruta: soluciones/registrar    + body
   * Enviroment: enviromment.ApiIP + enviroment.ApiCrSolucion, body: solucionDto
   * API REST: POST
   * Permisos: Administrador, curador y tecnico
   * @returns Realiza un registro en la tabla de soluciones y crea las relaciones entre reactivos
   * y soluciones en la tabla salidas_reactivo
   */
  @Post('registrar')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async crSolucion(
    @Body() solucionDto: CrSolucionDto,
  ): Promise<Salidas_reactivo[]> {
    return await this.solucionesService.crearSolucion(solucionDto);
  }

  /**
   * Ruta: soluciones/actualizar/:id_solucion    + body
   * Ejemplo: soluciones/actualizar/1    + body
   * Enviroment: enviromment.ApiIP + enviroment.ApiUpSolucion + id_solucion, body: solucionDto
   * API REST: PATCH
   * Permisos: Administrador, curador y tecnico
   * @returns Actualiza un registro en la tabla de soluciones y las relaciones de salidas_reactivos(si aplica)
   */
  @Patch('actualizar/:id_solucion')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async upSolucion(
    @Param('id_solucion', ParseIntPipe) id_solucion: number,
    @Body() solucionDto: UpSolucionDto,
  ) {
    return await this.solucionesService.upSolucion(id_solucion, solucionDto);
  }
  /**
   * Ruta: soluciones/des-reac/:id_solucion    + body
   * Ejemplo: soluciones/des-reac/1    + body
   * Enviroment: enviromment.ApiIP + enviroment.ApiDesReacSolucion + id_solucion
   * API REST: PATCH
   * Permisos: Administrador y curador
   * @returns Desactiva/Reactiva un registro en la tabla de soluciones
   */
  @Patch('des-reac/:id_solucion')
  @Auth(Roles_validos.admin, Roles_validos.curador)
  async desReacSolucion(
    @Param('id_solucion', ParseIntPipe) id_solucion: number,
  ) {
    return await this.solucionesService.desReacSolucion(id_solucion);
  }
}
