import { Module } from '@nestjs/common';
import { CortoPlazoController } from './corto-plazo.controller';
import { CortoPlazoService } from './corto-plazo.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Corto_plazo } from './entities/corto-plazo.entity';
import { Planograma } from 'src/planograma/entities/planograma.entity';
import { Datos_pasaporte } from 'src/datos-pasaporte/entities/datos-pasaporte.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { CortoPlazoGateway } from './gateway/corto-plazo.gateway';
import { ScheduleModule } from '@nestjs/schedule';
import { Celda_temporal_cr_plazo } from './entities/celda-temporal_cr_plazo.entity';

@Module({
  controllers: [CortoPlazoController],
  providers: [CortoPlazoService, CortoPlazoGateway],
  imports: [
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([
      Corto_plazo,
      Planograma,
      Datos_pasaporte,
      Usuarios,
      Celda_temporal_cr_plazo,
    ]),
  ],
})
export class CortoPlazoModule {}
