import { Module } from '@nestjs/common';
import { ProtocolosGeneralService } from './protocolos-general.service';
import { ProtocolosGeneralController } from './protocolos-general.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Protocolos_general } from './entities/protocolos-general.entity';
import { Datos_pasaporte } from 'src/datos-pasaporte/entities/datos-pasaporte.entity';

@Module({
  providers: [ProtocolosGeneralService],
  controllers: [ProtocolosGeneralController],
  imports: [TypeOrmModule.forFeature([Protocolos_general, Datos_pasaporte])],
})
export class ProtocolosGeneralModule {}
