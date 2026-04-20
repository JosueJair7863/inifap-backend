import { Module } from '@nestjs/common';
import { HistorialMantenimientoController } from './historial-mantenimiento.controller';
import { HistorialMantenimientoService } from './historial-mantenimiento.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Historial_mantenimientos } from './entities/historial-matentenimiento.entity';
import { Datos_pasaporte } from 'src/datos-pasaporte/entities/datos-pasaporte.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';

@Module({
  controllers: [HistorialMantenimientoController],
  providers: [HistorialMantenimientoService],
  imports: [
    TypeOrmModule.forFeature([
      Historial_mantenimientos,
      Datos_pasaporte,
      Usuarios,
    ]),
  ],
})
export class HistorialMantenimientoModule {}
