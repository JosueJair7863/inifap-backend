import { Module } from '@nestjs/common';
import { ImgUsController } from './img-us.controller';
import { ImgUsService } from './img-us.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ImgUs } from './entities/img-us.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';

@Module({
  controllers: [ImgUsController],
  providers: [ImgUsService],
  imports: [TypeOrmModule.forFeature([ImgUs, Usuarios])],
})
export class ImgUsModule {}
