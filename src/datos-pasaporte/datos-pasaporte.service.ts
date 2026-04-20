import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, UpdateResult } from 'typeorm';
import { Datos_pasaporte } from './entities/datos-pasaporte.entity';
import { CreateDatosPasaporteDto } from './dtos/cr-datos_pasaporte.dto';
import { UpDatosPasaporteDto } from './dtos/up-datos_pasaporte.dto';

@Injectable()
export class DatosPasaporteService {
  private readonly logger = new Logger(DatosPasaporteService.name);

  constructor(
    @InjectRepository(Datos_pasaporte)
    private readonly datosPasaporteRepository: Repository<Datos_pasaporte>,
  ) {}
  /**
   * Retorna todos los registros que están en la bd, de los datos
   * de pasaporte de las plantas
   * @returns Todos los registros en la bd de los datos de pasaporte
   */
  async getDatosPasaporte(): Promise<Datos_pasaporte[]> {
    try {
      const dtP = await this.datosPasaporteRepository.find();

      if (!dtP || dtP.length === 0) {
        throw new HttpException(
          'No se encontraron datos de pasaporte',
          HttpStatus.NOT_FOUND,
        );
      }

      return dtP;
    } catch (error) {
      console.error(
        'Ocurrió un error al intentar obtener los datos de pasaporte',
        error,
      );
      throw new HttpException(
        'Error al obtener los datos de pasaporte',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Retorna una fila de la tabla datos_pasaporte por su llave primaria,
   * es decir, obtiene un registro en especifico según el valor del id del
   * dato de pasaporte
   * @param id_dato Llave primaria del dato de pasaporte de la planta
   * @returns Una fila de dato de pasaporte de la planta.
   */
  async getDatoPasaporte(id_dato: number): Promise<Datos_pasaporte> {
    try {
      const dtP = await this.datosPasaporteRepository.findOne({
        where: { id_dato: id_dato },
      });

      if (!dtP) {
        throw new HttpException(
          'No se encontraron datos de pasaporte',
          HttpStatus.NOT_FOUND,
        );
      }

      return dtP;
    } catch (error) {
      console.error(
        'Ocurrió un error al intentar obtener los datos de pasaporte',
        error,
      );
      throw new HttpException(
        'Error al obtener los datos de pasaporte',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Crea un dato de pasaporte en la bd según los datos mandados según la estructura del
   * DTO
   * @param dtPasaporteDto Objeto DTO para crear un dato de pasaporte * REVISAR DTO *
   * @returns Dato pasaporte creado
   */
  async crDatoPasaporte(
    dtPasaporteDto: CreateDatosPasaporteDto,
  ): Promise<Datos_pasaporte> {
    try {
      const dtPF = await this.datosPasaporteRepository.findOne({
        where: { numero_trazabilidad: dtPasaporteDto.numero_trazabilidad },
      });

      if (dtPF) {
        throw new HttpException(
          'Numero de trazabilidad ya existente',
          HttpStatus.BAD_REQUEST,
        );
      }

      const dtPfC = this.datosPasaporteRepository.create(dtPasaporteDto);
      const dtPCS = await this.datosPasaporteRepository.save(dtPfC);
      console.log(`Registro existoso ${dtPCS}`);
      return dtPCS;
    } catch (error) {
      this.logger.error('Error al crear el dato de pasaporte', error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Error interno al crear dato de pasaporte',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Esta función permite registrar de forma masiva, varios registros de datos_pasaporte
   * por medio de un csv ingresado en el front. Las columnas del csv/xlsx deben coincidir con
   * el nombre de las propiedades del DTO.
   * @param dtos[] Arreglos de objetos
   *  DTO para crear un dato de pasaporte * REVISAR DTO *
   * @returns Datos de pasaporte creados
   */
  async crDatosPasaportes(
    dtos: CreateDatosPasaporteDto[],
  ): Promise<Datos_pasaporte[]> {
    // 1) Extraemos todas las trazabilidades del lote
    const trazas = dtos.map((d) => d.numero_trazabilidad);

    // 2) Buscamos si ya existen en la BD
    const existentes = await this.datosPasaporteRepository.find({
      where: { numero_trazabilidad: In(trazas) },
      select: ['numero_trazabilidad'],
    });

    if (existentes.length > 0) {
      const repetidos = existentes.map((e) => e.numero_trazabilidad);
      throw new HttpException(
        `Ya existen estos números de trazabilidad: ${repetidos.join(', ')}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    // 3) Creamos las entidades en memoria
    const entidades = this.datosPasaporteRepository.create(dtos);

    // 4) Salvamos todas de una vez
    try {
      const guardados = await this.datosPasaporteRepository.save(entidades);
      return guardados;
    } catch (error) {
      this.logger.error('Error al insertar lote de pasaportes', error.stack);
      throw new HttpException(
        'Error interno al registrar masivamente datos de pasaporte',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Actualiza una fila de registro de los datos de pasaporte según especifique la ID mandada
   * @param id_dato Llave primaria, de la fila a actualizar
   * @param dtPasaporteDto Objeto DTO (PartialType de CreateDatosPasaporteDTO) * REVISAR DTO *
   * @returns Objeto actualizado
   */
  async upDatoPasaporte(
    id_dato: number,
    dtPasaporteDto: UpDatosPasaporteDto,
  ): Promise<UpdateResult> {
    try {
      const dtPF = await this.datosPasaporteRepository.findOne({
        where: { id_dato: id_dato },
      });

      if (!dtPF) {
        throw new HttpException(
          'No se encontró el registro del dato de pasaporte a actualizar',
          HttpStatus.NOT_FOUND,
        );
      }

      const dtPUp = await this.datosPasaporteRepository.update(
        id_dato,
        dtPasaporteDto,
      );

      return dtPUp;
    } catch (error) {
      this.logger.error(
        'Error al actualizar el dato de pasaporte',
        error.stack,
      );
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Error interno al actualizar dato de pasaporte',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Desactiva un dato de pasaporte cambiando el valor de activo de true a false
   * @param id_dato Llave del dato de pasaporte a desactivar
   * @returns Columna activo = false
   */
  async desDatos_pasaporte(id_dato: number): Promise<UpdateResult> {
    try {
      const dtPF = await this.datosPasaporteRepository.findOne({
        where: { id_dato: id_dato },
      });
      if (!dtPF) {
        throw new HttpException(
          'No se encontró el dato de pasaporte a desactivar',
          HttpStatus.NOT_FOUND,
        );
      }

      const dtPUp = this.datosPasaporteRepository.update(id_dato, {
        activo: false,
      });

      return dtPUp;
    } catch (error) {
      this.logger.error(
        'Error al desactivar el dato de pasaporte',
        error.stack,
      );
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Error interno al desactivar dato de pasaporte',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Reactiva un dato de pasaporte cambiando el valor de activo de false a true
   * @param id_dato Llave del dato de pasaporte a reactivar
   * @returns Columna activo = true
   */
  async reactDatos_pasaporte(id_dato: number): Promise<UpdateResult> {
    try {
      const dtPF = await this.datosPasaporteRepository.findOne({
        where: { id_dato: id_dato },
      });
      if (!dtPF) {
        throw new HttpException(
          'No se encontró el dato de pasaporte a reactivar',
          HttpStatus.NOT_FOUND,
        );
      }

      const dtPUp = this.datosPasaporteRepository.update(id_dato, {
        activo: true,
      });

      return dtPUp;
    } catch (error) {
      this.logger.error('Error al reactivar el dato de pasaporte', error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Error interno al reactivar dato de pasaporte',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
