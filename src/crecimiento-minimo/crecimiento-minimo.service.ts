/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Crecimiento_minimo,
  EstadoCrMin,
} from './entities/crecimiento-minimo.entity';
import { DeleteResult, In, Not, Repository, UpdateResult } from 'typeorm';
import { Cr_crecimiento_minimoDTO } from './dtos/Cr_crecimiento-minimo.dto';
import { Datos_pasaporte } from 'src/datos-pasaporte/entities/datos-pasaporte.entity';
import { Planograma } from 'src/planograma/entities/planograma.entity';
import { UpCrecimientoMinimoDTO } from './dtos/Up_crecimiento-minimo.dto';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CrecimientoMinimoGateway } from './gateway/crecimiento-minimo.gateway';
import { Celda_temporal_cr_min } from './entities/celda_temporal_cr_min.entity';
import { Cr_crecimientos_minimoDTO } from './dtos/cr_masivo_crecimientos_minimos.dto';

@Injectable()
export class CrecimientoMinimoService {
  private readonly logger = new Logger(CrecimientoMinimoService.name);
  constructor(
    @InjectRepository(Crecimiento_minimo)
    private readonly crec_minRepository: Repository<Crecimiento_minimo>,
    @InjectRepository(Datos_pasaporte)
    private readonly datos_pasaporte: Repository<Datos_pasaporte>,
    @InjectRepository(Planograma)
    private readonly planogramaRepository: Repository<Planograma>,
    @InjectRepository(Usuarios)
    private readonly usuariosRepository: Repository<Usuarios>,
    @InjectRepository(Celda_temporal_cr_min)
    private readonly celdaTemporalCrMin: Repository<Celda_temporal_cr_min>,
    private readonly gatewayCrMin: CrecimientoMinimoGateway,
  ) {}

  /**
   * Obtiene  todos los registros de las plantas que se encuentran en la bd
   * bajo el protocolo de crecimiento mínimo.
   * Utilizar el type Crecimiento_minimo para obtener los valores
   * @returns Todas las plantas en crecimiento mínimo en la bd
   */
  async getCrecimientoMinimos(): Promise<Crecimiento_minimo[]> {
    try {
      const cr_minF = await this.crec_minRepository.find({
        relations: { planta_id: true, responsable_id: true, celda_id: true },
      });

      if (!cr_minF) {
        throw new HttpException(
          'No se encontraron registros de plantas bajo crecimiento mínimo',
          HttpStatus.NOT_FOUND,
        );
      }

      return cr_minF;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        'Ocurrió un error al intentar obtener las plantas bajo crecimiento mínimo',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  async getCrecimientoMinimo(id_cr_min: number) {
    try {
      const cr_minF = await this.crec_minRepository.findOne({
        where: { id_cr_min: id_cr_min },
        relations: { planta_id: true, responsable_id: true, celda_id: true },
      });

      if (!cr_minF) {
        throw new HttpException(
          'No se encontraron registros de plantas bajo crecimiento mínimo',
          HttpStatus.NOT_FOUND,
        );
      }

      return cr_minF;
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar obtener el registro ${id_cr_min} crecimiento mínimo: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Obtiene el registro de la tabla celda_temporal_crmin, según el no_celda y la planta
   * en crecimiento mínimo proporcionadas
   * @param id_cr_min id de la planta en crecimiento mínimo
   * @returns Un registro especifico de la tabla celda_temporal_crmin
   */
  async getCeldasTemporales(): Promise<Celda_temporal_cr_min[]> {
    try {
      const celda_temporal = await this.celdaTemporalCrMin.find({
        relations: {
          celda_id: true,
          cr_min_id: { celda_id: true, planta_id: true },
        },
      });
      return celda_temporal;
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar obtener las celdas temporales en crecimiento mínimo: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Obtiene el registro de la tabla celda_temporal_crmin, según el no_celda y la planta
   * en crecimiento mínimo proporcionadas
   * @param no_celda Número de la celda temporal a ocupar
   * @returns Un registro especifico de la tabla celda_temporal_crmin
   */
  async getCeldaTemporal(
    id_cr_min: number,
  ): Promise<Celda_temporal_cr_min | boolean> {
    try {
      const celda_temporal = await this.celdaTemporalCrMin.findOne({
        where: {
          cr_min_id: { id_cr_min: id_cr_min },
        },
        relations: {
          celda_id: true,
        },
      });
      if (celda_temporal) return celda_temporal;
      else return false;
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar obtener la celda temporal ${id_cr_min} en crecimiento mínimo: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Se encarga de registrar plantas en crecimiento mínimo de la base de datos.
   * Requiere solo de las llaves primarias de la planta_id (id_dato de la tabla datos_pasaporte)
   * , el id del responsable (llave primaria del usuario)
   * y de celda_id (id_celda de Planograma). La misma función se encarga de encontrar los
   * registros y armar el body como lo pide la entidad por si sola.
   * Utilizar en el front CrMinDto, para empaquetar de forma correcta el body
   * @param crMinDto Cuerpo tipo JSON del registro de planta en protocolo de crecimiento
   * mínimo a registrar
   * @returns Planta en crecimiento mínimo registrado en la bd
   */
  async crCrecimientoMinimo(
    crMinDto: Cr_crecimiento_minimoDTO,
  ): Promise<Crecimiento_minimo> {
    try {
      const planta = await this.datos_pasaporte.findOne({
        where: { id_dato: crMinDto.planta_id },
      });
      const celda = await this.planogramaRepository.findOne({
        where: { id_celda: crMinDto.celda_id },
      });
      const responsable = await this.usuariosRepository.findOne({
        where: { id_usuario: crMinDto.responsable_id },
      });

      if (!planta) {
        throw new HttpException(
          'No se encontró el registro de la planta a relacionar: planta_id',
          HttpStatus.NOT_FOUND,
        );
      }

      if (!celda) {
        throw new HttpException(
          'No se encontró el registro de la celda a relacionar: celda_id',
          HttpStatus.NOT_FOUND,
        );
      }

      if (!responsable) {
        throw new HttpException(
          'No se encontró el registro del usuario responsable a relacionar: responsable_id ' +
            responsable.id_usuario,
          HttpStatus.NOT_FOUND,
        );
      }

      const body = {
        medio_cultivo: crMinDto.medio_cultivo,
        concentracion_medio: crMinDto.concentracion_medio,
        fuente_carbono: crMinDto.fuente_carbono,
        concentracion_fuente_carbono: crMinDto.concentracion_fuente_carbono,
        temperatura_incubacion: crMinDto.temperatura_incubacion,
        periodo_conservacion: crMinDto.periodo_conservacion,
        cm_fecha_establecimiento: crMinDto.cm_fecha_establecimiento,
        ultimo_subcultivo: crMinDto.ultimo_subcultivo,
        siguiente_subcultivo: crMinDto.siguiente_subcultivo,
        no_subcultivos: crMinDto.no_subcultivos,
        observaciones: crMinDto.observaciones,
        planta_id: planta,
        celda_id: celda,
        responsable_id: responsable,
      };

      const crCrMin = this.crec_minRepository.create(body);
      const sCrMin = await this.crec_minRepository.save(crCrMin);
      if (crMinDto.celda_temporal) {
        const celdaF = await this.planogramaRepository
          .findOneOrFail({
            where: { no_celda: crMinDto.celda_temporal },
          })
          .catch(() => {
            throw new NotFoundException(
              `No se encontró el registro de corto plazo con id ${crMinDto.celda_temporal}`,
            );
          });
        const bodyCeldaTemporal = {
          celda_id: celdaF,
          cr_min_id: sCrMin,
        };

        const celdaCr = this.celdaTemporalCrMin.create(bodyCeldaTemporal);
        await this.celdaTemporalCrMin.save(celdaCr);
      }

      return sCrMin;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        'Ocurrió un error al intentar registrar una planta en crecimiento mínimo',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Actualiza el estado a Inspeccionado y las fechas de ultima y siguiente subcultivo,
   * indicando que a la planta se le ha dado mantenimiento.
   * @param id_cr_min Llave primaria del registro a dar mantenimiento
   * @param body fechas del ultimo y siguiente mantenimiento y estado Inspeccionado
   * @returns Registro actualizado
   */
  async mantenimiento(
    id_cr_min: number,
    body: UpCrecimientoMinimoDTO,
  ): Promise<UpdateResult> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const crMinF = await this.crec_minRepository
        .findOneOrFail({
          where: { id_cr_min: id_cr_min },
        })
        .catch(() => {
          throw new NotFoundException(
            `No se encontró el registro de corto plazo con id ${id_cr_min}`,
          );
        });

      const upBody = {
        siguiente_subcultivo: body.siguiente_subcultivo,
        ultimo_subcultivo: body.ultimo_subcultivo,
        estado: EstadoCrMin.inspeccionado,
      };

      return await this.crec_minRepository.update(id_cr_min, upBody);
    } catch (error) {
      console.error(error);
      throw new HttpException(
        `Ocurrió un error al intentar marcar el mantenimiento la planta en crecimiento
                mínimo con id ${id_cr_min}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }
  /**
   * Esta función permite registrar de forma masiva, varios registros de crecimiento_minimo
   * por medio de un csv ingresado en el front. Las columnas del csv/xlsx deben coincidir con
   * el nombre de las propiedades del DTO.
   * @param dtos Arreglos de objetos con forma Cr_crecimiento_minimoDTO
   * @returns Plantas en crecimiento_minimo registradas
   */
  async registroMasivoCrecimiento_minimo(
    dtos: Cr_crecimientos_minimoDTO[],
  ): Promise<Crecimiento_minimo[]> {
    // 1) extraemos todos los IDs únicos
    const plantaIds = [...new Set(dtos.map((d) => d.numero_trazabilidad))];
    const respIds = [...new Set(dtos.map((d) => d.username))];
    const celdasIDs = [...new Set(dtos.map((d) => d.no_celda))];

    // 2) buscamos de una vez todas las plantas y responsables
    const plantas = await this.datos_pasaporte.find({
      where: { numero_trazabilidad: In(plantaIds) },
    });
    const responsables = await this.usuariosRepository.find({
      where: { username: In(respIds) },
    });
    const celdas = await this.planogramaRepository.find({
      where: { no_celda: In(celdasIDs) },
    });

    // 3) construimos mapas para lookup rápido
    const plantaMap = new Map(plantas.map((p) => [p.numero_trazabilidad, p]));
    const respMap = new Map(responsables.map((u) => [u.username, u]));
    const celdaMap = new Map(celdas.map((m) => [m.no_celda, m]));
    // 4) validamos faltantes
    const faltanPlanta = plantaIds.filter((id) => !plantaMap.has(id));
    const faltanResp = respIds.filter((id) => !respMap.has(id));
    const faltanCeldas = celdasIDs.filter((id) => !celdaMap.has(id));
    if (faltanPlanta.length || faltanResp.length || faltanCeldas) {
      const msgs = [];
      if (faltanPlanta.length)
        msgs.push(`Planta(s) no encontradas: ${faltanPlanta.join(', ')}`);
      if (faltanResp.length)
        msgs.push(`Responsable(s) no encontrados: ${faltanResp.join(', ')}`);
      if (faltanCeldas.length)
        msgs.push(`Celda(s) no encontradas: ${faltanCeldas.join(', ')}`);
      throw new HttpException(msgs.join(' ; '), HttpStatus.BAD_REQUEST);
    }

    // 5) creamos todas las entidades en memoria
    const entities = dtos.map((dto) => {
      const {
        numero_trazabilidad,
        username,
        no_celda,
        celda_temporal,
        ...rest
      } = dto;
      return this.crec_minRepository.create({
        ...rest,
        celda_id: celdaMap.get(dto.no_celda),
        planta_id: plantaMap.get(dto.numero_trazabilidad),
        responsable_id: respMap.get(dto.username),
      });
    });

    // 6) salvamos todo en un solo batch
    try {
      const saved = await this.crec_minRepository.save(entities);
      const celdasTempIDs = [...new Set(dtos.map((d) => d.celda_temporal))];
      if (celdasTempIDs.length !== 0) {
        const celdas_temporales = await this.planogramaRepository.find({
          where: { no_celda: In(celdasTempIDs) },
        });
        const celdaTempMap = new Map(
          celdas_temporales.map((m) => [m.no_celda, m]),
        );
        const faltanCeldasTemporales = celdasTempIDs.filter(
          (id) => !celdaTempMap.has(id),
        );
        if (faltanCeldasTemporales) {
          const msgs = [];
          if (faltanCeldasTemporales.length)
            msgs.push(`Celda(s) no encontradas: ${faltanCeldas.join(', ')}`);
          throw new HttpException(msgs.join(' ; '), HttpStatus.BAD_REQUEST);
        }

        const celdasTemporalCr = dtos
          .map((dto, index) => {
            if (!dto.celda_temporal) return null;
            const celda = celdaTempMap.get(dto.celda_temporal);
            if (!celda) return null;

            return this.celdaTemporalCrMin.create({
              cr_min_id: saved[index], // cada cr_min ya guardado
              celda_id: celda,
            });
          })
          .filter(Boolean); // quitamos los nulls

        await this.celdaTemporalCrMin.save(celdasTemporalCr);
      }
      return saved;
    } catch (err) {
      this.logger.error('Error al insertar lote crecimiento_minimo', err.stack);
      throw new HttpException(
        'Error interno al registrar masivamente crecimiento_minimo',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Se encarga de actualizar datos de plantas en crecimiento mínimo de la base de datos.
   * Requiere solo de las llaves primarias de la planta_id (id_dato de la tabla datos_pasaporte)
   * y de celda_id (id_celda de Planograma). La misma función se encarga de encontrar los
   * registros y armar el body como lo pide la entidad por si sola.
   * @param crMinDto Cuerpo tipo JSON del registro de planta en protocolo de crecimiento
   * mínimo a editar
   * @returns Planta en crecimiento mínimo editado
   */
  async upCrecimientoMinimo(
    id_cr_min: number,
    crMinDto: UpCrecimientoMinimoDTO,
  ): Promise<UpdateResult> {
    try {
      const planta = await this.datos_pasaporte.findOne({
        where: { id_dato: crMinDto.planta_id },
      });
      const celda = await this.planogramaRepository.findOne({
        where: { id_celda: crMinDto.celda_id },
      });
      const crMinF = await this.crec_minRepository.findOne({
        where: { id_cr_min: id_cr_min },
      });
      const responsableF = await this.usuariosRepository.findOne({
        where: { id_usuario: crMinDto.responsable_id },
      });
      if (!crMinF) {
        throw new HttpException(
          `No se encontró la planta en crecimiento mínimo con id ${id_cr_min} en la bd`,
          HttpStatus.NOT_FOUND,
        );
      }
      if (!planta) {
        throw new HttpException(
          `No se encontró el registro de la planta a relacionar: planta_id ${crMinDto.planta_id}`,
          HttpStatus.NOT_FOUND,
        );
      }

      if (!celda) {
        throw new HttpException(
          `No se encontró el registro de la celda a relacionar: celda_id ${crMinDto.celda_id}`,
          HttpStatus.NOT_FOUND,
        );
      }

      if (!responsableF) {
        throw new HttpException(
          `No se encontró el registro del usuario responsable a 
          relacionar: responsable_id ${crMinDto.responsable_id}`,
          HttpStatus.NOT_FOUND,
        );
      }
      const body = {
        medio_cultivo: crMinDto.medio_cultivo,
        concentracion_medio: crMinDto.concentracion_medio,
        fuente_carbono: crMinDto.fuente_carbono,
        concentracion_fuente_carbono: crMinDto.concentracion_fuente_carbono,
        temperatura_incubacion: crMinDto.temperatura_incubacion,
        periodo_conservacion: crMinDto.periodo_conservacion,
        cm_fecha_establecimiento: crMinDto.cm_fecha_establecimiento,
        ultimo_subcultivo: crMinDto.ultimo_subcultivo,
        siguiente_subcultivo: crMinDto.siguiente_subcultivo,
        no_subcultivos: crMinDto.no_subcultivos,
        observaciones: crMinDto.observaciones,
        estado: crMinDto.estado,
        planta_id: planta,
        celda_id: celda,
        responsable_id: responsableF,
      };

      const upCrMin = await this.crec_minRepository.update(id_cr_min, body);
      if (crMinDto.celda_temporal) {
        const celdaF = await this.planogramaRepository.findOneOrFail({
          where: { no_celda: crMinDto.celda_temporal },
        });
        const celda_temporal = await this.celdaTemporalCrMin.findOneOrFail({
          where: { cr_min_id: { id_cr_min: crMinF.id_cr_min } },
          relations: { celda_id: true },
        });
        if (celda_temporal.celda_id !== celdaF) {
          await this.celdaTemporalCrMin.update(celda_temporal.id_crmin_celda, {
            celda_id: celdaF,
          });
        }
      }
      return upCrMin;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        `Ocurrió un error al intentar editar la planta en crecimiento
            mínimo con id ${id_cr_min}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Elimina un registro en la bd de la tabla crecimiento_minimo según la id
   * especificada.
   * @param id_cr_min Llave primaria de la planta en crecimiento mínimo a eliminar
   * @returns Registro de crecimiento mínimo eliminado de la bd
   */
  async delCrecimientoMinimo(id_cr_min: number): Promise<DeleteResult> {
    try {
      const crMinF = await this.crec_minRepository.findOne({
        where: { id_cr_min: id_cr_min },
      });

      if (!crMinF) {
        throw new HttpException(
          `No se encontró la planta en crecimiento mínimo con id: ${id_cr_min}`,
          HttpStatus.NOT_FOUND,
        );
      }

      const delCrMin = await this.crec_minRepository.delete(id_cr_min);

      return delCrMin;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        `Ocurrió un error al intentar eliminar la planta en crecimiento mínimo con id: ${id_cr_min}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Reactiva/desactiva un registro de crecimiento mínimo de la base de datos.
   * Si el registro que llegue a la función, está activo, lo desactiva, de lo
   * contrario, cambia su estado a no especificado.
   * @param id_cr_min Llave primaria del registro que se desea desactivar/reactivar
   * @returns Registro en estado inactivo/no especificado
   */
  async des_reacCrMin(id_cr_min: number) {
    try {
      const cr_minF = await this.crec_minRepository.findOne({
        where: { id_cr_min: id_cr_min },
      });

      if (!cr_minF) {
        throw new HttpException(
          `No se encontró registro en crecimiento_minimo con id ${id_cr_min}`,
          HttpStatus.NOT_FOUND,
        );
      }

      if (cr_minF.estado === EstadoCrMin.inactivo) {
        // El registro esta inactivo, será reactivado (estado no_especificado)
        return await this.crec_minRepository.update(id_cr_min, {
          estado: EstadoCrMin.no_especificado,
        });
      } else {
        // El registro esta activo (está bajo un estado diferente de inactivo)
        // El registro será desactivado
        return await this.crec_minRepository.update(id_cr_min, {
          estado: EstadoCrMin.inactivo,
        });
      }
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar desactivar/reactivar la planta en crecimiento mínimo con id: ${id_cr_min}. ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Esta función se ejecuta automáticamente cada día a las 8am, definido en el cron
   * Se encarga de cambiar el estado de cada registro en la tabla de crecimiento minimo
   * en base a las siguientes indicaciones:
   *  ** Si la siguiente_subcultivo - fecha actual > 2 semanas, cambia/mantiene
   *    estado a Inspeccionado.
   *  ** Si la siguiente_subcultivo - fecha actual <= 2 semanas, cambia/mantiene
   *    estado a Proximo para mantenimiento
   *  ** Si la siguiente_subcultivo <= fecha actual, cambia/mantiene estado a Requiere mantenimiento
   *
   * @returns Registros con estado actualizado, emite por medio del gateway Server lo siguiente:
   * id_cr_min: number;
   * nuevoEstado: string;
   * numero_trazabilidad: string;
   */
  @Cron(CronExpression.EVERY_DAY_AT_8AM)
  async crMinEstado() {
    this.logger.log('Iniciando chequeo de estados en crecimiento_minimo…');

    const todos = await this.crec_minRepository.find({
      where: { estado: Not(EstadoCrMin.inactivo) }, //Solo registros activos
      relations: { planta_id: true },
    });
    const ahora = new Date().getTime();
    const msEn2Semanas = 1000 * 60 * 60 * 24 * 14;
    for (const item of todos) {
      const sig = new Date(item.siguiente_subcultivo).getTime();
      let nuevoEstado: EstadoCrMin;

      if (sig - ahora > msEn2Semanas) {
        nuevoEstado = EstadoCrMin.inspeccionado;
      } else if (sig - ahora > 0 && sig - ahora <= msEn2Semanas) {
        nuevoEstado = EstadoCrMin.prox_mant;
      } else {
        // sig <= ahora
        nuevoEstado = EstadoCrMin.sin_mant;
      }

      if (item.estado !== nuevoEstado) {
        item.estado = nuevoEstado;
        await this.crec_minRepository.save(item);
        this.logger.log(
          `CrMin #${item.id_cr_min}: estado cambiado a ${nuevoEstado}`,
        );
      }
      if (
        item.estado === EstadoCrMin.prox_mant ||
        item.estado === EstadoCrMin.sin_mant
      ) {
        this.gatewayCrMin.notifyEstadoChange({
          id_cr_min: item.id_cr_min,
          nuevoEstado: nuevoEstado,
          numero_trazabilidad: item.planta_id.numero_trazabilidad,
        });
      }
    }

    this.logger.log('Chequeo de crecimiento_minimo finalizado.');
  }
}
