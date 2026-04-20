import { Module } from '@nestjs/common';
import { PlanogramaController } from './planograma.controller';
import { PlanogramaService } from './planograma.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Crecimiento_minimo } from 'src/crecimiento-minimo/entities/crecimiento-minimo.entity';
import { Planograma } from './entities/planograma.entity';
import { Celda_temporal_cr_min } from 'src/crecimiento-minimo/entities/celda_temporal_cr_min.entity';
import { Celda_temporal_cr_plazo } from 'src/corto-plazo/entities/celda-temporal_cr_plazo.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Crecimiento_minimo,
      Planograma,
      Celda_temporal_cr_min,
      Celda_temporal_cr_plazo,
    ]),
  ],
  controllers: [PlanogramaController],
  providers: [PlanogramaService],
})
export class PlanogramaModule {}
