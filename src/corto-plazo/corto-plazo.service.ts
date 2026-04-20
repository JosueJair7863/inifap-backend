import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Corto_plazo, EstadoCortoPlazo } from './entities/corto-plazo.entity';
import { In, Not, Repository, UpdateResult } from 'typeorm';
import { Planograma } from 'src/planograma/entities/planograma.entity';
import { Datos_pasaporte } from 'src/datos-pasaporte/entities/datos-pasaporte.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { CrCortoPlazoDto } from './dtos/cr_corto-plazo.dto';
import { UpCortoPlazoDto } from './dtos/up_corto-plazo.dto';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CortoPlazoGateway } from './gateway/corto-plazo.gateway';
import { Celda_temporal_cr_plazo } from './entities/celda-temporal_cr_plazo.entity';

@Injectable()
export class CortoPlazoService {
  private readonly logger = new Logger(CortoPlazoService.name);
  constructor(
    @InjectRepository(Corto_plazo)
    private readonly cortoPlazoRepository: Repository<Corto_plazo>,
    @InjectRepository(Planograma)
    private readonly planogramaRepository: Repository<Planograma>,
    @InjectRepository(Datos_pasaporte)
    private readonly datosPasaporteRepository: Repository<Datos_pasaporte>,
    @InjectRepository(Usuarios)
    private readonly usuariosRepository: Repository<Usuarios>,
    @InjectRepository(Celda_temporal_cr_plazo)
    private readonly celdaTemporalCrPlazo: Repository<Celda_temporal_cr_plazo>,
    private readonly gatewayCortoPlazo: CortoPlazoGateway,
  ) {}

  /**
   * Obtiene todos los registros de las plantas que se encuentran en la bd
   * bajo el protocolo de corto plazo.
   * Utilizar el type Corto_plazo para obtener los valores
   * @returns Todas las plantas en corto plazo en la bd
   */
  async getCortosPlazos(): Promise<Corto_plazo[]> {
    try {
      const cr_plF = await this.cortoPlazoRepository.find({
        relations: {
          planta_id: true,
          responsable_id: true,
          celda_id: true,
        },
      });

      if (!cr_plF) {
        throw new HttpException(
          'No se encontraron registros de plantas bajo corto plazo',
          HttpStatus.NOT_FOUND,
        );
      }

      return cr_plF;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        'Ocurrió un error al intentar obtener las plantas bajo corto plazo',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Obtiene un registro de corto plazo en especifico en la bd
   * Utilizar el type Corto_plazo para obtener los valores
   * @param id_cr_plazo ID del registro a obtener
   * @returns Todas las plantas en corto plazo en la bd
   */
  async getCortoPlazo(id_cr_plazo: number): Promise<Corto_plazo> {
    try {
      const cr_plF = await this.cortoPlazoRepository.findOne({
        where: { id_cr_plazo: id_cr_plazo },
        relations: { planta_id: true, responsable_id: true, celda_id: true },
      });

      if (!cr_plF) {
        throw new HttpException(
          'No se encontraron registros de plantas bajo corto plazo',
          HttpStatus.NOT_FOUND,
        );
      }

      return cr_plF;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        'Ocurrió un error al intentar obtener las plantas bajo corto plazo',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Obtiene todos los registros de celdas temporales en corto plazo
   * @returns Un registro especifico de la tabla celda_temporal_cr_plazo
   */
  async getCeldasTemporales(): Promise<Celda_temporal_cr_plazo[]> {
    try {
      return await this.celdaTemporalCrPlazo.find({
        relations: {
          celda_id: true,
          cr_plazo_id: { celda_id: true, planta_id: true },
        },
      });
    } catch (error) {
      console.error('Error en getCeldasTemporales:', error);
      throw new HttpException(
        `Error al obtener celdas temporales: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Obtiene el registro de la tabla celda_temporal_cr_plazo, según la planta
   * en corto plazo proporcionada
   * @param id_cr_plazo id de la planta en corto plazo
   * @returns Un registro especifico de la tabla celda_temporal_cr_plazo
   */
  async getCeldaTemporal(
    id_cr_plazo: number,
  ): Promise<Celda_temporal_cr_plazo | false> {
    try {
      const celda_temporal = await this.celdaTemporalCrPlazo.findOne({
        where: {
          cr_plazo_id: { id_cr_plazo: id_cr_plazo },
        },
        relations: { celda_id: true },
      });
      if (celda_temporal) {
        return celda_temporal;
      } else return false;
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar obtener la celda temporal ${id_cr_plazo} en corto plazo: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Se encarga de registrar plantas en corto_plazo de la base de datos.
   * Requiere solo de las llaves primarias de la planta_id (id_dato de la tabla datos_pasaporte)
   * , el id del responsable (llave primaria del usuario)
   * y de celda_id (id_celda de Planograma). La misma función se encarga de encontrar los
   * registros y armar el body como lo pide la entidad por si sola.
   * Utilizar en el front CortoPlazoDto, para empaquetar de forma correcta el body
   * @param crCrPlDto Cuerpo tipo JSON del registro de planta en protocolo de
   * corto plazo a registrar
   * @returns Planta en corto plazo registrado en la bd
   */
  async crCortoPlazo(crCrPlDto: CrCortoPlazoDto): Promise<Corto_plazo> {
    try {
      const planta = await this.datosPasaporteRepository.findOne({
        where: { id_dato: crCrPlDto.planta_id },
      });
      const celda = await this.planogramaRepository.findOne({
        where: { id_celda: crCrPlDto.celda_id },
      });
      const responsable = await this.usuariosRepository.findOne({
        where: { id_usuario: crCrPlDto.responsable_id },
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
        medio_cultivo: crCrPlDto.medio_cultivo,
        concentracion_medio: crCrPlDto.concentracion_medio,
        fuente_carbono: crCrPlDto.fuente_carbono,
        concentracion_fuente_carbono: crCrPlDto.concentracion_fuente_carbono,
        temperatura_incubacion: crCrPlDto.temperatura_incubacion,
        periodo_conservacion: crCrPlDto.periodo_conservacion,
        cm_fecha_establecimiento: crCrPlDto.cm_fecha_establecimiento,
        fecha_ult_inspeccion: crCrPlDto.fecha_ult_inspeccion,
        fecha_sig_inspeccion: crCrPlDto.fecha_sig_inspeccion,
        no_subcultivos: crCrPlDto.no_subcultivos,
        observaciones: crCrPlDto.observaciones,
        planta_id: planta,
        celda_id: celda,
        responsable_id: responsable,
      };
      console.log(body);
      const crCortoPlazo = this.cortoPlazoRepository.create(body);
      const sCortoPlazo = await this.cortoPlazoRepository.save(crCortoPlazo);
      if (crCrPlDto.celda_temporal) {
        const celdaF = await this.planogramaRepository
          .findOneOrFail({
            where: { no_celda: crCrPlDto.celda_temporal },
          })
          .catch(() => {
            throw new NotFoundException(
              `No se encontró el registro de corto plazo con id ${crCrPlDto.celda_temporal}`,
            );
          });
        const bodyCeldaTemporal = {
          celda_id: celdaF,
          cr_plazo_id: sCortoPlazo,
        };

        const celdaCr = this.celdaTemporalCrPlazo.create(bodyCeldaTemporal);
        await this.celdaTemporalCrPlazo.save(celdaCr);
      }
      return sCortoPlazo;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        `Ocurrió un error al intentar registrar una planta en corto plazo: ${error}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Se encarga de actualizar datos de plantas en corto plazo de la base de datos.
   * Requiere solo de las llaves primarias de la planta_id (id_dato de la tabla datos_pasaporte)
   * del responsable (llave primaria de usuarios), y
   *  de celda_id (id_celda de Planograma). La misma función se encarga de encontrar los
   * registros y armar el body como lo pide la entidad por si sola.
   * Utilizar en el front CortoPlazoDto, para empaquetar de forma correcta el body
   * @param CrPlDto Cuerpo tipo JSON del registro de planta en protocolo de corto plazo
   *  a editar
   * @returns Planta en corto plazo editado
   */
  async upCortoPlazo(
    id_cr_plazo: number,
    CrPlDto: UpCortoPlazoDto,
  ): Promise<UpdateResult> {
    try {
      const planta = await this.datosPasaporteRepository.findOne({
        where: { id_dato: CrPlDto.planta_id },
      });
      const celda = await this.planogramaRepository.findOne({
        where: { id_celda: CrPlDto.celda_id },
      });
      const crMinF = await this.cortoPlazoRepository.findOne({
        where: { id_cr_plazo: id_cr_plazo },
      });
      const responsableF = await this.usuariosRepository.findOne({
        where: { id_usuario: CrPlDto.responsable_id },
      });
      if (!crMinF) {
        throw new HttpException(
          `No se encontró la planta en corto plazo con id ${id_cr_plazo} en la bd`,
          HttpStatus.NOT_FOUND,
        );
      }
      if (!planta) {
        throw new HttpException(
          `No se encontró el registro de la planta a relacionar: planta_id ${CrPlDto.planta_id}`,
          HttpStatus.NOT_FOUND,
        );
      }

      if (!celda) {
        throw new HttpException(
          `No se encontró el registro de la celda a relacionar: celda_id ${CrPlDto.celda_id}`,
          HttpStatus.NOT_FOUND,
        );
      }

      if (!responsableF) {
        throw new HttpException(
          `No se encontró el registro del usuario responsable a 
            relacionar: responsable_id ${CrPlDto.responsable_id}`,
          HttpStatus.NOT_FOUND,
        );
      }
      const body = {
        medio_cultivo: CrPlDto.medio_cultivo,
        concentracion_medio: CrPlDto.concentracion_medio,
        fuente_carbono: CrPlDto.fuente_carbono,
        concentracion_fuente_carbono: CrPlDto.concentracion_fuente_carbono,
        temperatura_incubacion: CrPlDto.temperatura_incubacion,
        periodo_conservacion: CrPlDto.periodo_conservacion,
        cm_fecha_establecimiento: CrPlDto.cm_fecha_establecimiento,
        fecha_ult_inspeccion: CrPlDto.fecha_ult_inspeccion,
        fecha_sig_inspeccion: CrPlDto.fecha_sig_inspeccion,
        no_subcultivos: CrPlDto.no_subcultivos,
        observaciones: CrPlDto.observaciones,
        planta_id: planta,
        celda_id: celda,
        responsable_id: responsableF,
        estado: CrPlDto.estado,
      };

      const upCortoPlazo = await this.cortoPlazoRepository.update(
        id_cr_plazo,
        body,
      );
      if (CrPlDto.celda_temporal) {
        const celdaF = await this.planogramaRepository.findOneOrFail({
          where: { no_celda: CrPlDto.celda_temporal },
        });
        const celda_temporal = await this.celdaTemporalCrPlazo.findOneOrFail({
          where: {
            cr_plazo_id: { id_cr_plazo: Number(crMinF.id_cr_plazo) },
          },
          relations: { celda_id: true },
        });
        console.log(celdaF);
        console.log(celda_temporal);
        if (celda_temporal.celda_id.no_celda !== celdaF.no_celda) {
          await this.celdaTemporalCrPlazo.update(
            celda_temporal.id_crplazo_celda,
            { celda_id: celdaF },
          );
        }
      }

      return upCortoPlazo;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        `Ocurrió un error al intentar editar la planta en corto plazo con id ${id_cr_plazo}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }
  /**
   * Esta función permite registrar de forma masiva, varios registros de corto_plazo
   * por medio de un csv ingresado en el front. Las columnas del csv/xlsx deben coincidir con
   * el nombre de las propiedades del DTO.
   * @param dtos Arreglos de objetos con forma Cr_Corto_plazoDTO
   * @returns Plantas en corto_plazo registradas
   */
  async registroMasivoCorto_plazo(
    dtos: CrCortoPlazoDto[],
  ): Promise<Corto_plazo[]> {
    // 1) extraemos todos los IDs únicos
    const plantaIds = [...new Set(dtos.map((d) => d.planta_id))];
    const respIds = [...new Set(dtos.map((d) => d.responsable_id))];
    const celdasIDs = [...new Set(dtos.map((d) => d.celda_id))];
    // 2) buscamos de una vez todas las plantas y responsables
    const plantas = await this.datosPasaporteRepository.find({
      where: { id_dato: In(plantaIds) },
    });
    const responsables = await this.usuariosRepository.find({
      where: { id_usuario: In(respIds) },
    });
    const celdas = await this.planogramaRepository.find({
      where: { id_celda: In(celdasIDs) },
    });
    // 3) construimos mapas para lookup rápido
    const plantaMap = new Map(plantas.map((p) => [p.id_dato, p]));
    const respMap = new Map(responsables.map((u) => [u.id_usuario, u]));
    const celdaMap = new Map(celdas.map((m) => [m.id_celda, m]));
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
        planta_id: idPlanta,
        responsable_id: idResp,
        celda_id: idCelda,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        celda_temporal,
        ...rest
      } = dto;

      return this.cortoPlazoRepository.create({
        ...rest,
        planta_id: plantaMap.get(idPlanta),
        responsable_id: respMap.get(idResp),
        celda_id: celdaMap.get(idCelda),
      });
    });

    // 6) salvamos todo en un solo batch
    try {
      const saved = await this.cortoPlazoRepository.save(entities);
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

            return this.celdaTemporalCrPlazo.create({
              cr_plazo_id: saved[index], // cada corto_plazo ya guardado
              celda_id: celda,
            });
          })
          .filter(Boolean); // quitamos los nulls

        await this.celdaTemporalCrPlazo.save(celdasTemporalCr);
      }

      return saved;
    } catch (err) {
      this.logger.error('Error al insertar lote corto_plazo', err.stack);
      throw new HttpException(
        'Error interno al registrar masivamente corto_plazo',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Actualiza el estado a Inspeccionado y las fechas de ultima y siguiente inspeccion,
   * indicando que a la planta se le ha dado mantenimiento.
   * @param id_cr_plazo Llave primaria del registro a dar mantenimiento
   * @param body fechas del ultimo y siguiente mantenimiento y estado Inspeccionado
   * @returns Registro actualizado
   */
  async mantenimiento(
    id_cr_plazo: number,
    body: UpCortoPlazoDto,
  ): Promise<UpdateResult> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const crPlazoF = await this.cortoPlazoRepository
        .findOneOrFail({
          where: { id_cr_plazo: id_cr_plazo },
        })
        .catch(() => {
          throw new NotFoundException(
            `No se encontró el registro de corto plazo con id ${id_cr_plazo}`,
          );
        });

      const upBody = {
        fecha_sig_inspeccion: body.fecha_sig_inspeccion,
        fecha_ult_inspeccion: body.fecha_ult_inspeccion,
        estado: EstadoCortoPlazo.inspeccionado,
      };

      return await this.cortoPlazoRepository.update(id_cr_plazo, upBody);
    } catch (error) {
      console.error(error);
      throw new HttpException(
        `Ocurrió un error al intentar marcar el mantenimiento la planta en crecimiento
              mínimo con id ${id_cr_plazo}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Reactiva/desactiva un registro de corto plazo de la base de datos.
   * Si el registro que llegue a la función, está activo, lo desactiva, de lo
   * contrario, cambia su estado a no especificado.
   * @param id_cr_plazo Llave primaria del registro que se desea desactivar/reactivar
   * @returns Registro en estado inactivo/no especificado
   */
  async des_reacCortoPlazo(id_cr_plazo: number) {
    try {
      const cr_plazoF = await this.cortoPlazoRepository.findOne({
        where: { id_cr_plazo: id_cr_plazo },
      });

      if (!cr_plazoF) {
        throw new HttpException(
          `No se encontró registro en Corto_plazo con id ${id_cr_plazo}`,
          HttpStatus.NOT_FOUND,
        );
      }

      if (cr_plazoF.estado === EstadoCortoPlazo.inactivo) {
        // El registro esta inactivo, será reactivado (estado no_especificado)
        return await this.cortoPlazoRepository.update(id_cr_plazo, {
          estado: EstadoCortoPlazo.no_especificado,
        });
      } else {
        // El registro esta activo (está bajo un estado diferente de inactivo)
        // El registro será desactivado
        return await this.cortoPlazoRepository.update(id_cr_plazo, {
          estado: EstadoCortoPlazo.inactivo,
        });
      }
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar desactivar/reactivar la planta en corto plazo con id: ${id_cr_plazo}. ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Esta función se ejecuta automáticamente cada dos horas, definido en el cron
   * Se encarga de cambiar el estado de cada registro en la tabla de corto plazo
   * en base a las siguientes indicaciones:
   *  ** Si la fecha_sig_inspeccion - fecha actual > 2 semanas, cambia/mantiene
   *    estado a Inspeccionado.
   *  ** Si la fecha_sig_inspeccion - fecha actual <= 2 semanas, cambia/mantiene
   *    estado a Proximo para mantenimiento
   *  ** Si la fecha_sig_inspeccion <= fecha actual, cambia/mantiene estado a Requiere mantenimiento
   *
   * @returns Registros con estado actualizado, emite por medio del gateway Server lo siguiente:
   * id_cr_plazo: number;
   * nuevoEstado: string;
   * numero_trazabilidad: string;
   */
  @Cron(CronExpression.EVERY_DAY_AT_8AM)
  async cortoPlazoEstado() {
    this.logger.log('Iniciando chequeo de estados en corto_plazo…');

    const todos = await this.cortoPlazoRepository.find({
      where: { estado: Not(EstadoCortoPlazo.inactivo) }, //Solo plantas activas
      relations: { planta_id: true },
    });
    const ahora = new Date().getTime();
    const msEn2Semanas = 1000 * 60 * 60 * 24 * 14;
    for (const item of todos) {
      const sig = new Date(item.fecha_sig_inspeccion).getTime();
      let nuevoEstado: EstadoCortoPlazo;

      if (sig - ahora > msEn2Semanas) {
        nuevoEstado = EstadoCortoPlazo.inspeccionado;
      } else if (sig - ahora > 0 && sig - ahora <= msEn2Semanas) {
        nuevoEstado = EstadoCortoPlazo.prox_mant;
      } else {
        // sig <= ahora
        nuevoEstado = EstadoCortoPlazo.sin_mant;
      }

      if (item.estado !== nuevoEstado) {
        item.estado = nuevoEstado;
        await this.cortoPlazoRepository.save(item);
        this.logger.log(
          `CortoPlazo #${item.id_cr_plazo}: estado cambiado a ${nuevoEstado}`,
        );
      }
      if (
        item.estado === EstadoCortoPlazo.prox_mant ||
        item.estado === EstadoCortoPlazo.sin_mant
      ) {
        this.gatewayCortoPlazo.notifyEstadoChange({
          id_cr_plazo: item.id_cr_plazo,
          nuevoEstado: nuevoEstado,
          numero_trazabilidad: item.planta_id.numero_trazabilidad,
        });
      }
    }

    this.logger.log('Chequeo de corto_plazo finalizado.');
  }
}
