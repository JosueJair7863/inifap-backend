import {
  ClassSerializerInterceptor,
  Controller,
  Get,
  UseInterceptors,
} from '@nestjs/common';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { Roles_validos } from 'src/interfaces/roles_validos.enum';
import { ProtocolosGeneralService } from './protocolos-general.service';

@UseInterceptors(ClassSerializerInterceptor)
@Controller('protocolos-general')
export class ProtocolosGeneralController {
  constructor(private readonly protocolosGService: ProtocolosGeneralService) {}

  /**
   * Ruta: protocolos-general/
   * Enviroment: enviroment.ApiIP + enviroment.ApiGetProtocolosGeneral
   * API: GET
   * Permisos: Todos los usuarios.
   * @returns Arreglo con todos los registros de la tabla protocolos_general
   */
  @Get()
  @Auth(
    Roles_validos.admin,
    Roles_validos.curador,
    Roles_validos.tecnico,
    Roles_validos.consulta,
  )
  async getProtocolosGeneral() {
    return await this.protocolosGService.getProtocolosGeneral();
  }
}
