import { Module } from '@nestjs/common';
import { DatosPasaporteService } from './datos-pasaporte.service';
import { DatosPasaporteController } from './datos-pasaporte.controller';
import { Datos_pasaporte } from './entities/datos-pasaporte.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Crecimiento_minimo } from 'src/crecimiento-minimo/entities/crecimiento-minimo.entity';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  providers: [DatosPasaporteService],
  controllers: [DatosPasaporteController],
  imports: [
    TypeOrmModule.forFeature([Datos_pasaporte, Crecimiento_minimo]),
    AuthModule,
  ],
})
export class DatosPasaporteModule {}
