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
import { DatosPasaporteService } from './datos-pasaporte.service';
import { CreateDatosPasaporteDto } from './dtos/cr-datos_pasaporte.dto';
import { UpDatosPasaporteDto } from './dtos/up-datos_pasaporte.dto';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { Roles_validos } from 'src/interfaces/roles_validos.enum';

@UseInterceptors(ClassSerializerInterceptor)
@Controller('datos-pasaporte')
export class DatosPasaporteController {
  constructor(private readonly datos_pasaporteService: DatosPasaporteService) {}

  /**
   * Ruta: ApiIP + datos-pasaporte
   * @returns Arreglo de objetos de todos los datos pasaporte en la bd.
   */
  @Get()
  @Auth(
    Roles_validos.admin,
    Roles_validos.consulta,
    Roles_validos.curador,
    Roles_validos.tecnico,
  )
  async getDatosPasaporte() {
    return await this.datos_pasaporteService.getDatosPasaporte();
  }

  /**
   * Ruta: ApiIP + datos-pasaporte/:id_dato
   * Por ejemplo: datos-pasaporte/1
   * @param id_dato Llave primaria del dato pasaporte a consultar
   * @returns Dato pasaporte consultado en forma de objeto
   */
  @Get('/:id_dato')
  @Auth(
    Roles_validos.admin,
    Roles_validos.consulta,
    Roles_validos.curador,
    Roles_validos.tecnico,
  )
  async getDatoPasaporte(@Param('id_dato', ParseIntPipe) id_dato: number) {
    return await this.datos_pasaporteService.getDatoPasaporte(id_dato);
  }
  /**
   * Ruta: ApiIP + datos-pasaporte/crear   Body: JSON {...}
   * @param dtPasaporteDTO Estructura en forma de CreateDatosPasaporteDTO para crear un
   * dato de pasaporte
   * @returns Dato de pasaporte creado
   */
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  @Post('crear')
  async crearDatoPasaporte(@Body() dtPasaporteDTO: CreateDatosPasaporteDto) {
    return await this.datos_pasaporteService.crDatoPasaporte(dtPasaporteDTO);
  }
  /**
   * Ruta: ApiIP + datos-pasaporte/registroMasivo   Body: JSON {...}
   * @param dtPasaporteDTO Estructura en forma de CreateDatosPasaporteDTO[] para crear varios
   * datos de pasaportes
   * @returns Datos de pasaporte creados
   */
  @Auth(Roles_validos.admin, Roles_validos.curador, Roles_validos.tecnico)
  @Post('registroMasivo')
  async crearDatosPasaportes(
    @Body() dtPasaporteDTO: CreateDatosPasaporteDto[],
  ) {
    return await this.datos_pasaporteService.crDatosPasaportes(dtPasaporteDTO);
  }
  /**
   * Ruta: ApiIP + datos-pasaporte/:id_dato Body: JSON {...}
   * @param id_dato Llave primaria del dato a actualizar
   * @param dtPasaporteDTO Estructura en forma de UpDatosPasaporteDTO
   * (PartialType de CreateDatosPasaporteDTO) para crear un
   * dato de pasaporte
   * @returns Dato pasaporte actualizado
   */
  @Auth(Roles_validos.admin, Roles_validos.curador)
  @Patch('actualizar/:id_dato')
  async actualizarDatoPasaporte(
    @Param('id_dato', ParseIntPipe) id_dato: number,
    @Body() dtPasaporteDTO: UpDatosPasaporteDto,
  ) {
    return await this.datos_pasaporteService.upDatoPasaporte(
      id_dato,
      dtPasaporteDTO,
    );
  }
  /**
   * Ruta: ApiIP + datos-pasaporte/desactivar/:id_dato
   * Ejemplo: ApiIP + datos-pasaporte/desactivar/3
   * @param id_dato Llave primaria del dato a desactivar
   * @returns Dato pasaporte: activo = false
   */
  @Auth(Roles_validos.admin, Roles_validos.curador)
  @Patch('desactivar/:id_dato')
  async desactivarDatoPasaporte(
    @Param('id_dato', ParseIntPipe) id_dato: number,
  ) {
    return await this.datos_pasaporteService.desDatos_pasaporte(id_dato);
  }
  /**
   * Ruta: ApiIP + datos-pasaporte/reactivar/:id_dato
   * Ejemplo: ApiIP + datos-pasaporte/reactivar/3
   * @param id_dato Llave primaria del dato a reactivar
   * @returns Dato pasaporte: activo = true
   */
  @Auth(Roles_validos.admin, Roles_validos.curador)
  @Patch('reactivar/:id_dato')
  async reactivarDatoPasaporte(
    @Param('id_dato', ParseIntPipe) id_dato: number,
  ) {
    return await this.datos_pasaporteService.reactDatos_pasaporte(id_dato);
  }
}
