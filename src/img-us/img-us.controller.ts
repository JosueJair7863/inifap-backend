import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ImgUsService } from './img-us.service';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { Roles_validos } from 'src/interfaces/roles_validos.enum';
import { CrImgUsDto } from './dtos/cr-imgus.dto';
import { UpImgUsDto } from './dtos/up-imgus.dto';

@UseInterceptors(ClassSerializerInterceptor)
@Controller('img-us')
export class ImgUsController {
  constructor(private readonly imgUsService: ImgUsService) {}
  /**
   * Ruta: api/uploads/img-us/:id_usuario
   * Ejemplo: ApiUploads + ApiGetImgUs + '/' + id_usuario
   * Obtiene el registro de una imagen por medio del id del usuario
   * @param id_usuario Llave primaria del usuario
   * @returns Imagen correspondiente al usuario
   */
  @Get('/:id_usuario')
  @Auth(
    Roles_validos.admin,
    Roles_validos.curador,
    Roles_validos.tecnico,
    Roles_validos.consulta,
  )
  async getImgUs(@Param('id_usuario', ParseIntPipe) id_usuario: number) {
    return await this.imgUsService.getRutaImg(id_usuario);
  }

  @Post('crear')
  async crImgUs(@Body() imgUsDto: CrImgUsDto) {
    return await this.imgUsService.registrarImg(imgUsDto);
  }

  @Patch('actualizar/:id_img_us')
  async actualizarImgUs(
    @Param('id_img_us', ParseIntPipe) id_img_us: number,
    @Body() imgUsDto: UpImgUsDto,
  ) {
    return await this.imgUsService.upImgUs(id_img_us, imgUsDto);
  }

  @Post('subir-img')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/img-us',
        filename: (req, file, callback) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const fileExtName = extname(file.originalname);
          callback(null, `${file.fieldname}-${uniqueSuffix}${fileExtName}`);
        },
      }),
    }),
  )
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    return { ruta_img: file.filename };
  }
}
