import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { CrecimientoMinimoService } from './crecimiento-minimo.service';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { Roles_validos } from 'src/interfaces/roles_validos.enum';
import { Cr_crecimiento_minimoDTO } from './dtos/Cr_crecimiento-minimo.dto';
import { UpCrecimientoMinimoDTO } from './dtos/Up_crecimiento-minimo.dto';
import { Cr_crecimientos_minimoDTO } from './dtos/cr_masivo_crecimientos_minimos.dto';

@UseInterceptors(ClassSerializerInterceptor)
@Controller('crecimiento-minimo')
export class CrecimientoMinimoController {
  constructor(
    private readonly crecimientoMinimoService: CrecimientoMinimoService,
  ) {}

  /**
   * Ruta: crecimiento-minimo/
   * Enviroment: enviromment.ApiIP + enviroment.ApiGetCrMinimo
   * API REST: GET
   * Permisos: Todos los usuarios
   * @returns Retorna todos los registros en crecimiento_minimo
   */
  @Get()
  @Auth(
    Roles_validos.admin,
    Roles_validos.tecnico,
    Roles_validos.consulta,
    Roles_validos.curador,
  )
  async getCrecimientoMinimos() {
    return await this.crecimientoMinimoService.getCrecimientoMinimos();
  }
  /**
   * Ruta: crecimiento-minimo/celda_temporal
   * Enviroment: enviromment.ApiIP + enviroment.ApiGetCeldasTempCrMin
   * API REST: GET
   * Permisos: Todos los usuarios
   * @returns Retorna un registro en celda_temporal_crmin
   */
  @Get('/todas_celdas_temporales')
  @Auth(
    Roles_validos.admin,
    Roles_validos.curador,
    Roles_validos.tecnico,
    Roles_validos.consulta,
  )
  async getCeldasTemporales() {
    return await this.crecimientoMinimoService.getCeldasTemporales();
  }
  /**
   * Ruta: crecimiento-minimo/
   * Enviroment: enviromment.ApiIP + enviroment.ApiGetCrMinimo + id_cr_min
   * API REST: GET
   * Permisos: Todos los usuarios
   * @returns Retorna un registro en crecimiento_minimo
   */
  @Get('/:id_cr_min')
  @Auth(
    Roles_validos.admin,
    Roles_validos.tecnico,
    Roles_validos.consulta,
    Roles_validos.curador,
  )
  async getCrecimientoMinimo(
    @Param('id_cr_min', ParseIntPipe) id_cr_min: number,
  ) {
    return await this.crecimientoMinimoService.getCrecimientoMinimo(id_cr_min);
  }
  /**
   * Ruta: crecimiento-minimo/:no_celda/:id_cr_min
   * Enviroment: enviromment.ApiIP + enviroment.ApiGetCeldaTempCrMin + id_cr_min
   * API REST: GET
   * Permisos: Todos los usuarios
   * @returns Retorna un registro en celda_temporal_crmin
   */
  @Get('/celda_temporal/:id_cr_min')
  @Auth(
    Roles_validos.admin,
    Roles_validos.curador,
    Roles_validos.tecnico,
    Roles_validos.consulta,
  )
  async getCeldaTemporal(@Param('id_cr_min', ParseIntPipe) id_cr_min: number) {
    return await this.crecimientoMinimoService.getCeldaTemporal(id_cr_min);
  }
  /**
   * Ruta: crecimiento-minimo/Registrar    + body
   * Enviroment: enviromment.ApiIP + enviroment.ApiRegistrarCrMinimo, body: crMinDto
   * API REST: POST
   * Permisos: Administrador, curador y tecnico
   * @returns Realiza un registro en la tabla de crecimiento_minimo
   */
  @Post('registrar')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async crearCrecimientoMinimo(@Body() crMinDto: Cr_crecimiento_minimoDTO) {
    return await this.crecimientoMinimoService.crCrecimientoMinimo(crMinDto);
  }
  /**
   * Ruta: crecimiento-minimo/registrosMasivos    + body
   * Enviroment: enviromment.ApiIP + enviroment.ApiRegistroMasivoCrMinimos, body: crMinDto[]
   * API REST: POST
   * Permisos: Administrador, curador y tecnico
   * @returns Realiza registros en la tabla de crecimiento_minimo
   */
  @Post('registrosMasivos')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async crearCrecimientosMinimos(
    @Body() crMinDto: Cr_crecimientos_minimoDTO[],
  ) {
    return await this.crecimientoMinimoService.registroMasivoCrecimiento_minimo(
      crMinDto,
    );
  }
  /**
   * Ruta: crecimiento_minimo/mantenimiento/:id_cr_min
   * Ejemplo: crecimiento_minimo/mantenimiento/4
   * API REST: PATCH
   * Permisos: Admin, curador, tecnico
   * @param id_cr_min Llave primaria del registro en crecimiento_minimo a actualizar
   * @param UpCrPlDto  CrCortoPlazoDto (estructura del dto en el front)
   * @returns Registro en la tabla de crecimiento_minimo actualizado como mantenimiento
   */
  @Patch('mantenimiento/:id_cr_min')
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  async mantenimiento(
    @Param('id_cr_min', ParseIntPipe) id_cr_min: number,
    @Body() crMinDto: UpCrecimientoMinimoDTO,
  ) {
    return await this.crecimientoMinimoService.mantenimiento(
      id_cr_min,
      crMinDto,
    );
  }
  /**
   * Ruta: crecimiento-minimo/actualizar/:id_cr_min    + body
   * Ejemplo: crecimiento-minimo/actualizar/2    + body: crMinDto
   * Enviroment: enviromment.ApiIP + enviroment.ApiActualizarCrMinimo + id_cr_min, body: crMinDto
   * API REST: PATCH
   * Permisos: Administrador, curador
   * @returns Actualiza un registro en la tabla de crecimiento_minimo
   */
  @Patch('actualizar/:id_cr_min')
  @Auth(Roles_validos.admin, Roles_validos.curador)
  async actualizarCrecimientoMinimo(
    @Param('id_cr_min', ParseIntPipe) id_cr_min: number,
    @Body() crMinDto: UpCrecimientoMinimoDTO,
  ) {
    return await this.crecimientoMinimoService.upCrecimientoMinimo(
      id_cr_min,
      crMinDto,
    );
  }
  /**
   * Ruta: crecimiento-minimo/eliminar/:id_cr_min
   * Ejemplo: crecimiento-minimo/eliminar/2
   * Enviroment: enviromment.ApiIP + enviroment.ApiEliminarCrMinimo + id_cr_min
   * API REST: DELETE
   * Permisos: Administrador, curador
   * @returns Elimina un registro en la tabla de crecimiento_minimo
   */
  @Delete('eliminar/:id_cr_min')
  @Auth(Roles_validos.admin, Roles_validos.curador)
  async eliminarCrecimientoMinimo(
    @Param('id_cr_min', ParseIntPipe) id_cr_min: number,
  ) {
    return await this.crecimientoMinimoService.delCrecimientoMinimo(id_cr_min);
  }
  /**
   * Ruta: crecimiento-minimo/des-reac/:id_cr_min
   * Ejemplo: crecimiento-minimo/des-reac/2
   * Enviroment: enviromment.ApiIP + enviroment.ApiDesReacCrMinimo + id_cr_min, {} // Utilizar un body vacío
   * API REST: PATCH
   * Permisos: Administrador, curador
   * @returns Desactiva (Inactivo)/Reactiva (No especificado) un registro en la tabla de crecimiento_minimo
   */
  @Patch('des-reac/:id_cr_min')
  @Auth(Roles_validos.admin, Roles_validos.curador)
  async des_reacCrecimientoMinimo(
    @Param('id_cr_min', ParseIntPipe) id_cr_min: number,
  ) {
    return await this.crecimientoMinimoService.des_reacCrMin(id_cr_min);
  }
}
