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
import { ReactivosService } from './reactivos.service';
import { CrReactivoDto } from './dtos/cr-reactivo.dto';
import { UpReactivoDto } from './dtos/up-reactivo.dto';
import { Roles_validos } from 'src/interfaces/roles_validos.enum';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { CrMermaReactivoDto } from './dtos/cr-mermaReactivo.dto';

@UseInterceptors(ClassSerializerInterceptor)
@Controller('reactivos')
export class ReactivosController {
  constructor(private readonly reactivosService: ReactivosService) {}

  /**
   * Ruta: reactivos/
   * Enviroment: enviromment.ApiIP + enviroment.ApiGetReactivos
   * API REST: GET
   * Permisos: Todos los usuarios
   * @returns Retorna todos los registros en reactivos
   */
  @Get()
  @Auth(
    Roles_validos.admin,
    Roles_validos.consulta,
    Roles_validos.curador,
    Roles_validos.tecnico,
  )
  async getReactivos() {
    return await this.reactivosService.getReactivos();
  }

  /**
   * Ruta: reactivos/registrar    + body
   * Enviroment: enviromment.ApiIP + enviroment.ApiCrReactivo, body: reactDto
   * API REST: POST
   * Permisos: Administrador, curador y tecnico
   * @returns Realiza un registro en la tabla de reactivos
   */
  @Post('registrar')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async crReactivo(@Body() reactDto: CrReactivoDto) {
    console.log(reactDto);
    return await this.reactivosService.crReactivo(reactDto);
  }

  /**
   * Ruta: reactivos/registrar    + body
   * Enviroment: enviromment.ApiIP + enviroment.ApiCrReactivo, body: reactDto
   * API REST: POST
   * Permisos: Administrador, curador y tecnico
   * @returns Realiza un registro en la tabla de reactivos
   */
  @Post('registrar/merma')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async crMermaReactivo(@Body() mermaReactivoDto: CrMermaReactivoDto) {
    return await this.reactivosService.crMermaReactivo(mermaReactivoDto);
  }
  /**
   * Ruta: reactivos/actualizar/:id_reactivo    + body
   * Ejemplo: reactivos/actualizar/1    + body
   * Enviroment: enviromment.ApiIP + enviroment.ApiUpReactivo + id_reactivo, body: reactDto
   * API REST: PATCH
   * Permisos: Administrador, curador y tecnico
   * @returns Realiza un registro en la tabla de reactivos
   */
  @Patch('actualizar/:id_reactivo')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async upReactivo(
    @Param('id_reactivo', ParseIntPipe) id_reactivo: number,
    reactDto: UpReactivoDto,
  ) {
    return await this.reactivosService.upReactivo(id_reactivo, reactDto);
  }
  /**
   * Ruta: reactivos/des-reac/:id_reactivo    + body
   * Ejemplo: reactivos/des-reac/1    + body
   * Enviroment: enviromment.ApiIP + enviroment.ApiDesReacSolucion + id_reactivo
   * API REST: PATCH
   * Permisos: Administrador y curador
   * @returns Desactiva/Reactiva un registro en la tabla de reactivos
   */
  @Patch('reac-des/:id_reactivo')
  @Auth(Roles_validos.admin, Roles_validos.curador)
  async reacDesReactivo(
    @Param('id_reactivo', ParseIntPipe) id_reactivo: number,
  ) {
    return await this.reactivosService.reacDesReactivo(id_reactivo);
  }
}
