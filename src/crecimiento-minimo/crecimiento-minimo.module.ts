import { Module } from '@nestjs/common';
import { CrecimientoMinimoService } from './crecimiento-minimo.service';
import { CrecimientoMinimoController } from './crecimiento-minimo.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Crecimiento_minimo } from './entities/crecimiento-minimo.entity';
import { Datos_pasaporte } from 'src/datos-pasaporte/entities/datos-pasaporte.entity';
import { Planograma } from 'src/planograma/entities/planograma.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { CrecimientoMinimoGateway } from './gateway/crecimiento-minimo.gateway';
import { ScheduleModule } from '@nestjs/schedule';
import { Celda_temporal_cr_min } from './entities/celda_temporal_cr_min.entity';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([
      Crecimiento_minimo,
      Datos_pasaporte,
      Planograma,
      Usuarios,
      Celda_temporal_cr_min,
    ]),
  ],
  providers: [CrecimientoMinimoService, CrecimientoMinimoGateway],
  controllers: [CrecimientoMinimoController],
})
export class CrecimientoMinimoModule {}
