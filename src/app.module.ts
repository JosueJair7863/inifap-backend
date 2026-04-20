import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { RolesModule } from './roles/roles.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { DatosPasaporteModule } from './datos-pasaporte/datos-pasaporte.module';
import { LogsModule } from './logsdb/logs.module';
import { CrecimientoMinimoModule } from './crecimiento-minimo/crecimiento-minimo.module';
import { PlanogramaModule } from './planograma/planograma.module';
import { ReactivosModule } from './reactivos/reactivos.module';
import { SolucionesModule } from './soluciones/soluciones.module';
import { CriopreservacionModule } from './criopreservacion/criopreservacion.module';
import { ProtocolosGeneralModule } from './protocolos-general/protocolos-general.module';
import { HistorialMantenimientoModule } from './historial-mantenimiento/historial-mantenimiento.module';
import { CortoPlazoModule } from './corto-plazo/corto-plazo.module';
import { ImgUsModule } from './img-us/img-us.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DB_URL,
      synchronize: false,
      autoLoadEntities: true,
    }),
    AuthModule,
    UsuariosModule,
    RolesModule,
    DatosPasaporteModule,
    LogsModule,
    CrecimientoMinimoModule,
    PlanogramaModule,
    ReactivosModule,
    SolucionesModule,
    CriopreservacionModule,
    ProtocolosGeneralModule,
    HistorialMantenimientoModule,
    CortoPlazoModule,
    ImgUsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
