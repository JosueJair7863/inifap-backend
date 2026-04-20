import { Module } from '@nestjs/common';
import { ReactivosController } from './reactivos.controller';
import { ReactivosService } from './reactivos.service';
import { Reactivos } from './entities/reactivos.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Soluciones } from 'src/soluciones/entities/soluciones.entity';
import { Salidas_reactivo } from '../soluciones/entities/salidas_reactivo.entity';
import { Mermas_reactivo } from './entities/mermas_reactivo.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { ReactivosGateway } from './gateway/reactivos.gateway';

@Module({
  controllers: [ReactivosController],
  providers: [ReactivosService, ReactivosGateway],
  imports: [
    TypeOrmModule.forFeature([
      Reactivos,
      Soluciones,
      Salidas_reactivo,
      Mermas_reactivo,
      Usuarios,
    ]),
  ],
})
export class ReactivosModule {}
