import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ImgUs } from './entities/img-us.entity';
import { Repository } from 'typeorm';
import { CrImgUsDto } from './dtos/cr-imgus.dto';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { UpImgUsDto } from './dtos/up-imgus.dto';
import { join } from 'path';
import { promises as fs } from 'fs';

@Injectable()
export class ImgUsService {
  constructor(
    @InjectRepository(ImgUs)
    private readonly imgUsRepository: Repository<ImgUs>,
    @InjectRepository(Usuarios)
    private readonly usuariosRepository: Repository<Usuarios>,
  ) {}
  /**
   * Retorna la ruta de la imagen de perfil según la id del usuario dada
   * @param id_usuario id del usuario a obtener su imagen de perfil
   * @returns registro en img us del usuario dado
   */
  async getRutaImg(id_usuario: number): Promise<ImgUs | null> {
    try {
      const imgUs = await this.imgUsRepository
        .findOneOrFail({
          where: { usuario_id: { id_usuario: id_usuario } },
        })
        .catch(() => {
          return null;
        });

      return imgUs;
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar obtener el registro de la imagen del usuario: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Crea un registro en img_us mediante la ruta_img y el usuario_id proporcionados.
   * Esta función debe ser ejecutada después de haber subido la imángen de perfil al servidor
   * @param imgUsDto Valores de ruta_img y usuario_id (solo el id)
   * @returns registro en img_us creado
   */
  async registrarImg(imgUsDto: CrImgUsDto): Promise<ImgUs> {
    try {
      const usuario = await this.usuariosRepository
        .findOneOrFail({
          where: { id_usuario: imgUsDto.usuario_id },
        })
        .catch(() => {
          throw new NotFoundException(
            `No se encontró el registro del usuario con id ${imgUsDto.usuario_id}`,
          );
        });

      const imgUsCr = this.imgUsRepository.create({
        ruta_img: imgUsDto.ruta_img,
        usuario_id: usuario,
      });

      const imgUsS = this.imgUsRepository.save(imgUsCr);
      return imgUsS;
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar registrar la imagen del usuario: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Esta función actualiza la foto de perfil del usuario por medio del id del registro
   * y la ruta de la imagen proporcionada.
   * Esta función también, elimina la imagen anterior del servidor y deja solo la nueva
   * foto de perfil en el computador
   * @param id_img_us ID del registro a cambiar la ruta_img
   * @param imgUsDto el valor de ruta_img
   * @returns Registro actualizado
   */
  async upImgUs(id_img_us: number, imgUsDto: UpImgUsDto): Promise<ImgUs> {
    try {
      const imgUs = await this.imgUsRepository
        .findOneOrFail({
          where: { id_img_us: id_img_us },
        })
        .catch(() => {
          throw new NotFoundException(
            `No se encontró el registro de imagen con id ${id_img_us}`,
          );
        });

      const antImg = imgUs.ruta_img;

      if (imgUs) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const img = await this.imgUsRepository.update(id_img_us, {
          ruta_img: imgUsDto.ruta_img,
        });
        const updatedImg = await this.imgUsRepository.findOne({
          where: { id_img_us },
        });

        // Si la ruta nueva es distinta a la anterior, elimina el archivo antiguo
        if (antImg && antImg !== imgUsDto.ruta_img) {
          // Construir la ruta completa al archivo (asegúrate de que la carpeta 'uploads' sea la correcta)
          const filePath = join(process.cwd(), 'uploads/img-us', antImg);
          try {
            await fs.unlink(filePath);
            console.log('Archivo eliminado:', filePath);
          } catch (err) {
            console.error('Error al eliminar el archivo:', err);
            // Puedes decidir si lanzar error o continuar
          }
        }

        return updatedImg;
      }
    } catch (error) {
      console.error('Error al guardar el img del usuario:', error);
      throw new HttpException(
        'Ocurrió un error al obtener el registro del img',
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
