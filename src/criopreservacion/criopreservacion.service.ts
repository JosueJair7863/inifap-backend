import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Criopreservacion,
  EstadoCrio,
} from './entities/criopreservacion.entity';
import { In, Repository, UpdateResult } from 'typeorm';
import { Datos_pasaporte } from 'src/datos-pasaporte/entities/datos-pasaporte.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { CrCrioDto } from './dtos/cr-criopreservacion.dto';
import { UpCrioDto } from './dtos/up-criopreservacion.dto';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CriopreservacionGateway } from './gateway/criopreservacion.gateway';

@Injectable()
export class CriopreservacionService {
  private readonly logger = new Logger(CriopreservacionService.name);
  constructor(
    @InjectRepository(Criopreservacion)
    private readonly criopRepository: Repository<Criopreservacion>,
    @InjectRepository(Datos_pasaporte) // Entidad de plantas para planta_id
    private readonly datosPasaporteRepository: Repository<Datos_pasaporte>,
    @InjectRepository(Usuarios) //Entidad de usuarios para el responsable
    private readonly usuariosRepository: Repository<Usuarios>,
    private readonly gatewayCriop: CriopreservacionGateway,
  ) {}

  /**
   * Obtiene todos los registros de la tabla de criopreservacion
   * y arroja en forma de un arreglo, junto con el objeto
   * de responsable_id (Usuarios) y planta_id (datos_pasaporte)
   * @returns Todos los registros en la tabla de criopreservacion
   */
  async getCriop(): Promise<Criopreservacion[]> {
    try {
      const criopF = await this.criopRepository.find({
        relations: ['responsable_id', 'planta_id'],
      });
      if (!criopF || criopF.length === 0) {
        throw new HttpException(
          `No se encontraron registros de plantas en criopreservación`,
          HttpStatus.NOT_FOUND,
        );
      }

      return criopF;
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar obtener las plantas bajo protocolo de criopreservación: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Esta función sirve para obtener un registro específico en criopreservación
   * mediante la llave primaria proporcionada, además de la planta_id (datos-pasaporte)
   * y el responsable_id (Usuarios) correspondientes
   * @param id_criop Llave primaria del registro en criopreservación a obtener
   * @returns Objeto de registro en criopreservacion + planta_id + responsable_id
   */
  async getOneCriop(id_criop: number): Promise<Criopreservacion> {
    try {
      const criopF = await this.criopRepository.findOne({
        where: { id_criop: id_criop },
        relations: { responsable_id: true, planta_id: true },
      });
      if (!criopF) {
        throw new HttpException(
          `No se encontró el registro en la tabla criopreservación con id: ${id_criop}`,
          HttpStatus.NOT_FOUND,
        );
      }
      return criopF;
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar obtener el registro de criopreservación con id ${id_criop}: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Esta función se encarga de crear un nuevo registro en la tabla de criopreservación
   * Todas las propiedades necesarias están definidas en su entidad así como en CrCrioDto.
   * Cabe recordar que planta_id y responsable_id son objetos, pero debe recibir solo las
   * llaves primarias, la función se encargará de conseguir los objetos completos y armar
   * el body para registrar las relaciones en la bd.
   * @param criopDto Objeto tipo CrCrioDto (también definido en el front), las propiedades
   * planta_id y responsable_id son llaves primarias, los objetos se buscan y se cargan dentro
   * de la función
   * @returns Nuevo registro en la tabla de criopreservación
   */
  async crearCrioPreservacion(criopDto: CrCrioDto): Promise<Criopreservacion> {
    try {
      console.log(criopDto);
      const plantaF = await this.datosPasaporteRepository.findOne({
        where: { id_dato: criopDto.planta_id },
      });
      if (!plantaF) {
        throw new HttpException(
          `No se encontró la planta a relacionar con id: ${criopDto.planta_id}`,
          HttpStatus.NOT_FOUND,
        );
      }
      const responsableF = await this.usuariosRepository.findOne({
        where: { id_usuario: criopDto.responsable_id },
      });
      if (!responsableF) {
        throw new HttpException(
          `No se encontró al usuario responsable a relacionar con id: ${criopDto.responsable_id}`,
          HttpStatus.NOT_FOUND,
        );
      }
      //Arma el objeto completo, plantaF y responsableF son las relaciones
      //encontradas según los id's dados
      const body = {
        tecnica: criopDto.tecnica,
        tamano_explante: criopDto.tamano_explante,
        medio_precultivo: criopDto.medio_precultivo,
        tiempo_precultivo: criopDto.tiempo_precultivo,
        concentracion_suc_precultivo: criopDto.concentracion_suc_precultivo,
        concentracion_alginato: criopDto.concentracion_alginato,
        concentracion_cloruro: criopDto.concentracion_cloruro,
        tiempo_polimerizacion: criopDto.tiempo_polimerizacion,
        concentracion_ls: criopDto.concentracion_ls,
        tiempo_ls: criopDto.tiempo_ls,
        concentracion_sol_recalentamiento:
          criopDto.concentracion_sol_recalentamiento,
        tiempo_sol_recalentamiento: criopDto.tiempo_sol_recalentamiento,
        medio_recuperacion: criopDto.medio_recuperacion,
        rcv_recuperacion: criopDto.rcv_recuperacion,
        tipo_vitrificacion: criopDto.tipo_vitrificacion,
        tiempo_vitrificacion: criopDto.tiempo_vitrificacion,
        fecha_establecimiento: criopDto.fecha_establecimiento,
        fecha_ultima_recuperacion: criopDto.fecha_ultima_recuperacion,
        fecha_sig_recuperacion: criopDto.fecha_sig_recuperacion,
        estado: criopDto.estado,
        celda: criopDto.celda,
        planta_id: plantaF,
        responsable_id: responsableF,
      };

      const criopCr = this.criopRepository.create(body);
      return await this.criopRepository.save(criopCr);
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar registrar en criopreservación: ${error}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }
  /**
   * Esta función permite registrar de forma masiva, varios registros de criopreservacion
   * por medio de un csv ingresado en el front. Las columnas del csv/xlsx deben coincidir con
   * el nombre de las propiedades del DTO.
   * @param dtos Arreglos de objetos con forma CrCrioDto
   * @returns Plantas en criopreservacion registradas
   */
  async registroMasivoCriopreservacion(
    dtos: CrCrioDto[],
  ): Promise<Criopreservacion[]> {
    // 1) extraemos todos los IDs únicos
    const plantaIds = [...new Set(dtos.map((d) => d.planta_id))];
    const respIds = [...new Set(dtos.map((d) => d.responsable_id))];

    // 2) buscamos de una vez todas las plantas y responsables
    const plantas = await this.datosPasaporteRepository.find({
      where: { id_dato: In(plantaIds) },
    });
    const responsables = await this.usuariosRepository.find({
      where: { id_usuario: In(respIds) },
    });

    // 3) construimos mapas para lookup rápido
    const plantaMap = new Map(plantas.map((p) => [p.id_dato, p]));
    const respMap = new Map(responsables.map((u) => [u.id_usuario, u]));

    // 4) validamos faltantes
    const faltanPlanta = plantaIds.filter((id) => !plantaMap.has(id));
    const faltanResp = respIds.filter((id) => !respMap.has(id));
    if (faltanPlanta.length || faltanResp.length) {
      const msgs = [];
      if (faltanPlanta.length)
        msgs.push(`Planta(s) no encontradas: ${faltanPlanta.join(', ')}`);
      if (faltanResp.length)
        msgs.push(`Responsable(s) no encontrados: ${faltanResp.join(', ')}`);
      throw new HttpException(msgs.join(' ; '), HttpStatus.BAD_REQUEST);
    }

    // 5) creamos todas las entidades en memoria
    const entities = dtos.map((dto) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { planta_id, responsable_id, ...rest } = dto;
      return this.criopRepository.create({
        ...rest,
        planta_id: plantaMap.get(dto.planta_id),
        responsable_id: respMap.get(dto.responsable_id),
      });
    });

    // 6) salvamos todo en un solo batch
    try {
      const saved = await this.criopRepository.save(entities);
      return saved;
    } catch (err) {
      this.logger.error('Error al insertar lote criopreservacion', err.stack);
      throw new HttpException(
        'Error interno al registrar masivamente criopreservación',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Actualiza el estado a Recuperado y las fechas de ultima y siguiente recuperacion,
   * indicando que a la planta se le ha dado mantenimiento.
   * @param id_criop Llave primaria del registro a dar mantenimiento
   * @param body fechas del ultimo y siguiente mantenimiento y estado Inspeccionado
   * @returns Registro actualizado
   */
  async mantenimiento(
    id_criop: number,
    body: UpCrioDto,
  ): Promise<UpdateResult> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const crMinF = await this.criopRepository
        .findOneOrFail({
          where: { id_criop: id_criop },
        })
        .catch(() => {
          throw new NotFoundException(
            `No se encontró el registro de criopreservacion con id ${id_criop}`,
          );
        });

      const upBody = {
        fecha_sig_recuperacion: body.fecha_sig_recuperacion,
        fecha_ultima_recuperacion: body.fecha_ultima_recuperacion,
        estado: EstadoCrio.recuperado,
      };

      return await this.criopRepository.update(id_criop, upBody);
    } catch (error) {
      console.error(error);
      throw new HttpException(
        `Ocurrió un error al intentar marcar el mantenimiento la planta en criopreservacion con id ${id_criop}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }
  /**
   * Actualiza las propiedades de una fila en la tabla de criopreservación, según
   * se especifiquen en el dto recibido. También maneja llaves primarias de
   * planta_id y responsable_id, la función se encarga del resto
   * @param id_criop Llave primaria del registro en criopreservación a actualizar
   * @param criopDto Propiedades a actualizar. Utiliza PartialType de CrCrioDto (UpCrioDto)
   * También maneja solo las llaves primarias de planta_id y responsable_id, la función
   * se encarga de conseguir los objetos
   * @returns Registro en criopreservación actualizado.
   */
  async upCriop(id_criop: number, criopDto: UpCrioDto): Promise<UpdateResult> {
    try {
      if (criopDto.planta_id) {
        const plantaF = await this.datosPasaporteRepository.findOne({
          where: { id_dato: criopDto.planta_id },
        });
        if (!plantaF) {
          throw new HttpException(
            `Dato de pasaporte con id ${criopDto.planta_id} no encontrado`,
            HttpStatus.NOT_FOUND,
          );
        }
        await this.criopRepository.update(id_criop, { planta_id: plantaF });
      }
      if (criopDto.responsable_id) {
        const responsableF = await this.usuariosRepository.findOne({
          where: { id_usuario: criopDto.responsable_id },
        });
        if (!responsableF) {
          throw new HttpException(
            `Usuario con id ${criopDto.responsable_id} no encontrado`,
            HttpStatus.NOT_FOUND,
          );
        }
        await this.criopRepository.update(id_criop, {
          responsable_id: responsableF,
        });
      }
      //Omite los valores de planta_id y responsable_id
      //Ya que estos atributos ya se manipularon con anterioridad
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { planta_id, responsable_id, ...restoDatos } = criopDto;

      return await this.criopRepository.update(id_criop, restoDatos);
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar actualizar un registro con id ${id_criop} en criopreservación: ${error}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }
  /**
   * Desactiva un registro en criopreservación si su estado es diferente de "Inactivo"
   * De lo contrario, lo reactivo actualizando su estado a "No especificado"
   * @param id_criop Llave primaria del registro en criopreservación a manipular
   * @returns Registro desactivado/reactivado (Se conviernte en no_especificado)
   */
  async des_reactCriop(id_criop: number) {
    try {
      const criopF = await this.criopRepository.findOne({
        where: { id_criop: id_criop },
      });

      if (!criopF) {
        throw new HttpException(
          `No se encontró el registro de criopreservación con id ${id_criop} en la bd`,
          HttpStatus.NOT_FOUND,
        );
      }

      if (criopF.estado === EstadoCrio.inactivo) {
        //Registro inactivo, será reactivado
        return await this.criopRepository.update(id_criop, {
          estado: EstadoCrio.no_especificado,
        });
      } else {
        // Registro activo de alguna forma según lo especifica el enum
        // El registro será desactivado
        return await this.criopRepository.update(id_criop, {
          estado: EstadoCrio.inactivo,
        });
      }
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar desactivar/reactivar un registro con id ${id_criop} en criopreservación: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Esta función se ejecuta automáticamente cada dos horas, definido en el cron
   * Se encarga de cambiar el estado de cada registro en la tabla de criopreservacion
   * en base a las siguientes indicaciones:
   *  ** Si la fecha_sig_recuperacion - fecha actual > 2 semanas, cambia/mantiene
   *    estado a Recuperado.
   *  ** Si la fecha_sig_recuperacion - fecha actual <= 2 semanas, cambia/mantiene
   *    estado a Proximo para recuperacion
   *  ** Si la fecha_sig_recuperacion <= fecha actual, cambia/mantiene estado a Requiere recuperacion
   */
  @Cron(CronExpression.EVERY_DAY_AT_8AM)
  async criopreservacionEstado() {
    this.logger.log('Iniciando chequeo de estados en criopreservacion…');

    const todos = await this.criopRepository.find();
    const ahora = new Date().getTime();
    const msEn2Semanas = 1000 * 60 * 60 * 24 * 14;
    for (const item of todos) {
      const sig = new Date(item.fecha_sig_recuperacion).getTime();
      let nuevoEstado: EstadoCrio;

      if (sig - ahora > msEn2Semanas) {
        nuevoEstado = EstadoCrio.recuperado;
      } else if (sig - ahora > 0 && sig - ahora <= msEn2Semanas) {
        nuevoEstado = EstadoCrio.prox_rec;
      } else {
        // sig <= ahora
        nuevoEstado = EstadoCrio.sin_rec;
      }

      if (item.estado !== nuevoEstado) {
        item.estado = nuevoEstado;
        await this.criopRepository.save(item);
        this.logger.log(
          `Criopreservacion #${item.id_criop}: estado cambiado a ${nuevoEstado}`,
        );
      }
      if (
        item.estado === EstadoCrio.prox_rec ||
        item.estado === EstadoCrio.sin_rec
      ) {
        this.gatewayCriop.notifyEstadoChange({
          id_criop: item.id_criop,
          nuevoEstado: nuevoEstado,
          numero_trazabilidad: item.planta_id.numero_trazabilidad,
        });
      }
    }

    this.logger.log('Chequeo de criopreservacion finalizado.');
  }
}
