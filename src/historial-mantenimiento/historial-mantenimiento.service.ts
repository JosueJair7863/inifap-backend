import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Historial_mantenimientos } from './entities/historial-matentenimiento.entity';
import { Repository, UpdateResult } from 'typeorm';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Datos_pasaporte } from 'src/datos-pasaporte/entities/datos-pasaporte.entity';
import { CrHistMantDto } from './dtos/cr-hm.dto';
import { UpHistMantDto } from './dtos/up-hm.dto';

@Injectable()
export class HistorialMantenimientoService {
  constructor(
    @InjectRepository(Historial_mantenimientos)
    private readonly histMantRepository: Repository<Historial_mantenimientos>,
    @InjectRepository(Usuarios)
    private readonly usuariosRepository: Repository<Usuarios>,
    @InjectRepository(Datos_pasaporte)
    private readonly datosPasaporteRepository: Repository<Datos_pasaporte>,
  ) {}

  /**
   * Obtiene todos los registros que están en la tabla de historial_mantenimiento
   * Utiliza el tipo historial_mantenimiento para la estructura de los datos obtenidos
   * @returns Un arreglo con todos los registros de la tabla historial_mantenimientos
   */
  async getHistorial(): Promise<Historial_mantenimientos[]> {
    try {
      const histF: Historial_mantenimientos[] =
        await this.histMantRepository.find({
          relations: { planta_id: true, responsable_id: true },
        });

      if (histF.length === 0) {
        throw new HttpException(
          `No se encontraron registros de historial de mantenimientos.`,
          HttpStatus.NOT_FOUND,
        );
      }

      return histF;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        `Ocurrió un error al intentar obtener el historial de mantenimientos: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Esta función se encarga de crear un nuevo registro en la tabla de historial_mantenimiento
   * Todas las propiedades necesarias están definidas en su entidad así como en CrHistMantDto.
   * Cabe recordar que planta_id y responsable_id son objetos, pero debe recibir solo las
   * llaves primarias, la función se encargará de conseguir los objetos completos y armar
   * el body para registrar las relaciones en la bd.
   * @param histMantDto Objeto tipo CrHistMantDto (también definido en el front), las propiedades
   * planta_id y responsable_id son llaves primarias, los objetos se buscan y se cargan dentro
   * de la función
   * @returns Nuevo registro en la tabla de historial_mantenimiento
   */
  async crHistMant(
    histMantDto: CrHistMantDto,
  ): Promise<Historial_mantenimientos> {
    try {
      const [responsable, planta] = await Promise.all([
        this.usuariosRepository.findOne({
          where: { id_usuario: histMantDto.responsable_id },
        }),
        this.datosPasaporteRepository.findOne({
          where: { id_dato: histMantDto.planta_id },
        }),
      ]);

      if (!planta) {
        throw new HttpException(
          `No se encontró la planta con id: ${histMantDto.planta_id} en la bd`,
          HttpStatus.NOT_FOUND,
        );
      }
      if (!responsable) {
        throw new HttpException(
          `No se encontró el usuario con id: ${histMantDto.responsable_id} en la bd`,
          HttpStatus.NOT_FOUND,
        );
      }

      const hMantCr = this.histMantRepository.create({
        ...histMantDto,
        responsable_id: responsable,
        planta_id: planta,
      });
      return await this.histMantRepository.save(hMantCr);
    } catch (error) {
      console.error(error);
      throw new HttpException(
        `Ocurrió un error al intentar crear un registro en historial de mantenimientos: ${error}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }
  /**
   * Actualiza un registro en historial_mantenimientos según el id proporcionado. Al igual que en
   * crear un registro, proporcione solo las llaves primarias, el back se encargará del resto.
   * @param id_histMant id del registro a actualizar
   * @param histMantDto Cuerpo parcial del dto CrHistMantDto
   * @returns Objeto actualizado en historial_mantenimiento
   */
  async upHistMant(
    id_histMant: number,
    histMantDto: UpHistMantDto,
  ): Promise<UpdateResult> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const [responsable, planta, histMant] = await Promise.all([
        this.usuariosRepository
          .findOneOrFail({
            where: { id_usuario: histMantDto.responsable_id },
          })
          .catch(() => {
            throw new NotFoundException(
              `No se encontró el registro ${histMantDto.responsable_id} en usuarios`,
            );
          }),
        this.datosPasaporteRepository
          .findOneOrFail({
            where: { id_dato: histMantDto.planta_id },
          })
          .catch(() => {
            throw new NotFoundException(
              `No se encontró el registro ${histMantDto.planta_id} en datos pasaporte`,
            );
          }),
        this.histMantRepository
          .findOneOrFail({
            where: { id_mantenimiento: id_histMant },
          })
          .catch(() => {
            throw new NotFoundException(
              `No se encontró el registro ${id_histMant} en historial_mantenimiento`,
            );
          }),
      ]);

      return await this.histMantRepository.update(id_histMant, {
        ...histMantDto,
        responsable_id: responsable,
        planta_id: planta,
      });
    } catch (error) {
      console.error(error);
      throw new HttpException(
        `Ocurrió un error al intentar actualizar el registro en historial de mantenimientos con id ${id_histMant}: ${error}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
