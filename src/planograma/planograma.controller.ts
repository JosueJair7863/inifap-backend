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
import { PlanogramaService } from './planograma.service';
import { Roles_validos } from 'src/interfaces/roles_validos.enum';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { CrCeldaDto } from './dtos/cr_celda.dto';
import { UpCeldaDto } from './dtos/up_celda.dto';

@UseInterceptors(ClassSerializerInterceptor)
@Controller('planograma')
export class PlanogramaController {
  constructor(private readonly planogramaService: PlanogramaService) {}

  @Get()
  @Auth(
    Roles_validos.admin,
    Roles_validos.curador,
    Roles_validos.tecnico,
    Roles_validos.consulta,
  )
  async getCeldasPlanograma() {
    return await this.planogramaService.getCeldas();
  }

  @Get('/:id_celda')
  @Auth(
    Roles_validos.admin,
    Roles_validos.curador,
    Roles_validos.tecnico,
    Roles_validos.consulta,
  )
  async getCelda(@Param('id_celda', ParseIntPipe) id_celda: number) {
    return await this.planogramaService.getCelda(id_celda);
  }

  @Post('registrar')
  @Auth(Roles_validos.admin, Roles_validos.curador)
  async crCelda(@Body() celdaDto: CrCeldaDto) {
    return await this.planogramaService.crCelda(celdaDto);
  }

  @Patch('actualizar/:id_celda')
  @Auth(Roles_validos.admin, Roles_validos.curador)
  async upCelda(
    @Param('id_celda', ParseIntPipe) id_celda: number,
    @Body() celdaDto: UpCeldaDto,
  ) {
    return await this.planogramaService.upCelda(id_celda, celdaDto);
  }

  @Delete('eliminar/:id_celda')
  @Auth(Roles_validos.admin, Roles_validos.curador)
  async delCelda(@Param('id_celda', ParseIntPipe) id_celda: number) {
    return await this.planogramaService.eliminarCelda(id_celda);
  }
}
