import { Module } from '@nestjs/common';
import { CriopreservacionService } from './criopreservacion.service';
import { CriopreservacionController } from './criopreservacion.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Criopreservacion } from './entities/criopreservacion.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Datos_pasaporte } from 'src/datos-pasaporte/entities/datos-pasaporte.entity';
import { ScheduleModule } from '@nestjs/schedule';
import { CriopreservacionGateway } from './gateway/criopreservacion.gateway';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([Criopreservacion, Usuarios, Datos_pasaporte]),
  ],
  providers: [CriopreservacionService, CriopreservacionGateway],
  controllers: [CriopreservacionController],
})
export class CriopreservacionModule {}
