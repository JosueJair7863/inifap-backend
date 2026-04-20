import { Module } from '@nestjs/common';
import { SolucionesService } from './soluciones.service';
import { SolucionesController } from './soluciones.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Soluciones } from './entities/soluciones.entity';
import { Reactivos } from 'src/reactivos/entities/reactivos.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Salidas_reactivo } from 'src/soluciones/entities/salidas_reactivo.entity';

@Module({
  providers: [SolucionesService],
  controllers: [SolucionesController],
  imports: [
    TypeOrmModule.forFeature([
      Soluciones,
      Reactivos,
      Usuarios,
      Salidas_reactivo,
    ]),
  ],
})
export class SolucionesModule {}
