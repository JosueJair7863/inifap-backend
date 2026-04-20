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
import { CortoPlazoService } from './corto-plazo.service';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { Roles_validos } from 'src/interfaces/roles_validos.enum';
import { CrCortoPlazoDto } from './dtos/cr_corto-plazo.dto';
import { UpCortoPlazoDto } from './dtos/up_corto-plazo.dto';

@UseInterceptors(ClassSerializerInterceptor)
@Controller('corto-plazo')
export class CortoPlazoController {
  constructor(private readonly cortoPlazoService: CortoPlazoService) {}

  /**
   * Ruta: corto-plazo/
   * Enviroment: enviromment.ApiIP + enviroment.ApiGetCortosPlazos
   * API REST: GET
   * Permisos: Todos los usuarios
   * @returns Retorna todos los registros en corto_plazo
   */
  @Get()
  @Auth(
    Roles_validos.admin,
    Roles_validos.consulta,
    Roles_validos.curador,
    Roles_validos.tecnico,
  )
  async getCortosPlazos() {
    return await this.cortoPlazoService.getCortosPlazos();
  }
  /**
   * Ruta: corto-plazo/celda_temporal
   * Enviroment: enviromment.ApiIP + enviroment.ApiGetCeldasTempCrPlazo
   * API REST: GET
   * Permisos: Todos los usuarios
   * @returns Retorna un registro en celda_temporal_cr_plazo
   */
  @Get('/todas_celdas_temporales')
  @Auth(
    Roles_validos.admin,
    Roles_validos.curador,
    Roles_validos.tecnico,
    Roles_validos.consulta,
  )
  async getAllCeldasTemporales() {
    return await this.cortoPlazoService.getCeldasTemporales();
  }
  /**
   * Ruta: corto-plazo/
   * Enviroment: enviromment.ApiIP + enviroment.ApiGetCortoPlazo
   * API REST: GET
   * Permisos: Todos los usuarios
   * @returns Retorna un registro de corto_plazo
   */
  @Get('/:id_cr_plazo')
  @Auth(
    Roles_validos.admin,
    Roles_validos.consulta,
    Roles_validos.curador,
    Roles_validos.tecnico,
  )
  async getCortoPlazo(@Param('id_cr_plazo', ParseIntPipe) id_cr_plazo: number) {
    return await this.cortoPlazoService.getCortoPlazo(id_cr_plazo);
  }
  /**
   * Ruta: corto-plazo/celda_temporal/:id_cr_plazo
   * Enviroment: enviromment.ApiIP + enviroment.ApiGetCeldaTempCrPlazo + id_cr_plazo
   * API REST: GET
   * Permisos: Todos los usuarios
   * @returns Retorna un registro en celda_temporal_cr_plazo
   */
  @Get('/celda_temporal/:id_cr_plazo')
  @Auth(
    Roles_validos.admin,
    Roles_validos.curador,
    Roles_validos.tecnico,
    Roles_validos.consulta,
  )
  async getCeldaTemporal(
    @Param('id_cr_plazo', ParseIntPipe) id_cr_plazo: number,
  ) {
    return await this.cortoPlazoService.getCeldaTemporal(id_cr_plazo);
  }
  /**
   * Ruta: corto_plazo/registrar
   * Enviroment: enviroment.ApiIP + enviroment.ApiCrCortoPlazo
   * API REST: POST
   * Permisos: Admin, curador, tecnico
   * @param CrCrPlDto CrCortoPlazoDto (estructura del dto en el front)
   * @returns Registro en la tabla de corto_plazo creado
   */
  @Post('registrar')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async crCortoPlazo(@Body() CrCrPlDto: CrCortoPlazoDto) {
    return await this.cortoPlazoService.crCortoPlazo(CrCrPlDto);
  }
  /**
   * Ruta: corto_plazo/registroMasivo
   * Enviroment: enviroment.ApiIP + enviroment.ApiRegistroMasivoCortosPlazos
   * API REST: POST
   * Permisos: Admin, curador, tecnico
   * @param CrCrPlDto[] CrCortoPlazoDto (estructura del dto en el front)
   * @returns Registro en la tabla de corto_plazo creados
   */
  @Post('registroMasivo')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async crCortosPlazos(@Body() CrCrPlDto: CrCortoPlazoDto[]) {
    return await this.cortoPlazoService.registroMasivoCorto_plazo(CrCrPlDto);
  }
  /**
   * Ruta: corto_plazo/mantenimiento/:id_cr_plazo
   * Ejemplo: corto_plazo/mantenimiento/4
   * API REST: PATCH
   * Permisos: Admin, curador, tecnico
   * @param id_cr_plazo Llave primaria del registro en corto_plazo a actualizar
   * @param UpCrPlDto  CrCortoPlazoDto (estructura del dto en el front)
   * @returns Registro en la tabla de corto_plazo actualizado como mantenimiento
   */
  @Patch('mantenimiento/:id_cr_plazo')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async mantenimiento(
    @Param('id_cr_plazo', ParseIntPipe) id_cr_plazo: number,
    @Body() crPlazoDto: UpCortoPlazoDto,
  ) {
    return await this.cortoPlazoService.mantenimiento(id_cr_plazo, crPlazoDto);
  }
  /**
   * Ruta: corto_plazo/actualizar/:id_cr_plazo
   * Ejemplo: corto_plazo/actualizar/4
   * API REST: PATCH
   * Permisos: Admin, curador, tecnico
   * @param id_cr_plazo Llave primaria del registro en corto_plazo a actualizar
   * @param UpCrPlDto  CrCortoPlazoDto (estructura del dto en el front)
   * @returns Registro en la tabla de corto_plazo actualizado
   */
  @Patch('actualizar/:id_cr_plazo')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async upCortoPlazo(
    @Param('id_cr_plazo', ParseIntPipe) id_cr_plazo: number,
    @Body() UpCrPlDto: UpCortoPlazoDto,
  ) {
    return await this.cortoPlazoService.upCortoPlazo(id_cr_plazo, UpCrPlDto);
  }
  /**
   * Ruta: corto_plazo/des-reac/:id_cr_plazo
   * Ejemplo: corto_plazo/des-reac/4
   * API REST: PATCH
   * Permisos: Admin, curador
   * @param id_cr_plazo Llave primaria del registro en corto_plazo a actualizar
   * @returns Registro en la tabla de corto_plazo desactivado/reactivado
   */
  @Patch('des-reac/:id_cr_plazo')
  @Auth(Roles_validos.admin, Roles_validos.curador)
  async desReactCortoPlazo(
    @Param('id_cr_plazo', ParseIntPipe) id_cr_plazo: number,
  ) {
    return await this.cortoPlazoService.des_reacCortoPlazo(id_cr_plazo);
  }
}
