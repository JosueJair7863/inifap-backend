import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Protocolos_general } from './entities/protocolos-general.entity';
import { Repository } from 'typeorm';
import { Datos_pasaporte } from 'src/datos-pasaporte/entities/datos-pasaporte.entity';

@Injectable()
export class ProtocolosGeneralService {
  constructor(
    @InjectRepository(Protocolos_general)
    private readonly protocolosGRepository: Repository<Protocolos_general>,
    @InjectRepository(Datos_pasaporte)
    private readonly datosPasaporteRepository: Repository<Datos_pasaporte>,
  ) {}

  async getProtocolosGeneral(): Promise<Protocolos_general[]> {
    try {
      const protocolosF = await this.protocolosGRepository.find({
        relations: {
          planta_id: true,
          corto_plazo: true,
          criop: true,
          cr_min: true,
        },
      });

      if (protocolosF.length === 0) {
        throw new HttpException(
          `No se encontraron registros en la tabla Protocolos General`,
          HttpStatus.NOT_FOUND,
        );
      }

      return protocolosF;
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar obtener los registros de protocolos general: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Esta función tiene el objetivo de encontrar un registro de protocolos_general
   * por medio del id de la planta ¿Por qué? Después de un registro en alguna
   * tabla de protocolo de conservación, se almacena la planta que está bajo dicho protocolo
   * en esa tabla, y por lo tanto, para marcar el protocolo en el que está siendo puesto
   * una planta, buscamos por la planta id y actualizamos la relación del protocolo.
   * @param planta_id Llave foránea de la planta a buscar
   * @returns Un objeto de protocolos_general
   */
  async getProtocoloGeneralByPlantaId(
    planta_id: number,
  ): Promise<Protocolos_general> {
    try {
      const planta = await this.datosPasaporteRepository.find({
        where: { id_dato: planta_id },
      });
      const protocoloF = await this.protocolosGRepository.findOne({
        where: { planta_id: planta },
        relations: {
          planta_id: true,
          corto_plazo: true,
          criop: true,
          cr_min: true,
        },
      });

      if (!protocoloF) {
        throw new HttpException(
          `No se encontraron registros en la tabla Protocolos General con id de planta ${planta_id}`,
          HttpStatus.NOT_FOUND,
        );
      }

      return protocoloF;
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar obtener los registros de protocolos general: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
