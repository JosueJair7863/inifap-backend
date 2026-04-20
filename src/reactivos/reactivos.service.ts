import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EstadoReactivo, Reactivos } from './entities/reactivos.entity';
import { Repository, UpdateResult } from 'typeorm';
import { CrReactivoDto } from './dtos/cr-reactivo.dto';
import { UpReactivoDto } from './dtos/up-reactivo.dto';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Salidas_reactivo } from 'src/soluciones/entities/salidas_reactivo.entity';
import { ReactivosGateway } from './gateway/reactivos.gateway';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CrMermaReactivoDto } from './dtos/cr-mermaReactivo.dto';
import { Mermas_reactivo } from './entities/mermas_reactivo.entity';
import { UpMermaReactivoDto } from './dtos/up-mermaReactivo.dto';

@Injectable()
export class ReactivosService {
  constructor(
    @InjectRepository(Reactivos)
    private readonly reactivosRepository: Repository<Reactivos>,
    @InjectRepository(Usuarios)
    private readonly usuariosRepository: Repository<Usuarios>,
    @InjectRepository(Salidas_reactivo)
    private readonly salidasReactivoRepository: Repository<Salidas_reactivo>,
    @InjectRepository(Mermas_reactivo)
    private readonly mermasReactivosRepository: Repository<Mermas_reactivo>,
    private readonly gatewayReactivos: ReactivosGateway,
  ) {}

  /**
   * Busca y retorna todos los registros de reactivos que se encuentran el la
   * base de datos en un arreglo tipo Reactivos.
   * Utilizar Type Reactivos para obtener los valores de forma estructurada
   * @returns Retorna un arreglo con todos los reactivos registrados en la BD
   */
  async getReactivos(): Promise<Reactivos[]> {
    try {
      const reactF = await this.reactivosRepository.find({
        relations: { investigador_id: true },
      });

      if (reactF.length === 0) {
        throw new HttpException(
          `No se encontraron registros en Reactivos`,
          HttpStatus.NOT_FOUND,
        );
      }

      return reactF;
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar obtener todos los registros de reactivos: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Crea un registro de un reactivo en la base de datos.
   * Los datos de entrada (body) deben coincidir con el dto
   * @param reactDto Datos a registrar del reactivo
   * @returns Registro exitoso, objeto tipo Reactivos
   */
  async crReactivo(reactDto: CrReactivoDto): Promise<Reactivos> {
    try {
      const investigador = await this.usuariosRepository
        .findOneOrFail({
          where: { id_usuario: reactDto.investigador_id },
        })
        .catch(() => {
          throw new HttpException(
            `Usuario investigador no encontrado`,
            HttpStatus.NOT_FOUND,
          );
        });
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { investigador_id, ...restoDto } = reactDto;

      const body = {
        ...restoDto,
        investigador_id: investigador, // asignas el objeto usuario
      };

      const reactCr = this.reactivosRepository.create(body);

      return await this.reactivosRepository.save(reactCr);
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar crear un registro en reactivos: ${error}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Se llama a esta API cuando un reactivo ha sido agotado, y por lo tanto, al investigador/
   * técnico le compete registrar la baja, la fecha en la que se terminó y la cantidad de merma.
   * @param mermaReactivoDto Body de la merma a registrar
   * @returns Merma registrada
   */
  async crMermaReactivo(mermaReactivoDto: CrMermaReactivoDto) {
    try {
      const reactivo_id = await this.reactivosRepository
        .findOneOrFail({
          where: { id_reactivo: mermaReactivoDto.reactivo_id },
        })
        .catch(() => {
          throw new HttpException(
            `Reactivo no encontrado`,
            HttpStatus.NOT_FOUND,
          );
        });

      const body = { ...mermaReactivoDto, reactivo_id };

      const mermaReactivoCr = this.mermasReactivosRepository.create(body);
      return await this.mermasReactivosRepository.save(mermaReactivoCr);
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar crear un registro en mermas_reactivo: ${error}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Actualiza un registro en la tabla reactivos, según la llave primaria proporcionada,
   * y actualizar los datos especificados. De preferencia, no traer columnas vacías
   * al body de datos.
   * @param id_reactivo Llave primaria del registro en reactivos a actualizar
   * @param reactDto Body de los datos a actualizar
   * @returns Registro actualizado, objeto tipo reactivos.
   */
  async upReactivo(
    id_reactivo: number,
    reactDto: UpReactivoDto,
  ): Promise<UpdateResult> {
    try {
      const reactF = await this.reactivosRepository.findOne({
        where: { id_reactivo: id_reactivo },
      });
      const investigador_id = await this.usuariosRepository
        .findOneOrFail({
          where: { id_usuario: reactDto.investigador_id },
        })
        .catch(() => {
          throw new HttpException(
            `Usuario investigador no encontrado`,
            HttpStatus.NOT_FOUND,
          );
        });
      if (!reactF) {
        throw new HttpException(
          `No se encontró el registro con id ${id_reactivo} a actualizar en la BD`,
          HttpStatus.NOT_FOUND,
        );
      }
      const body = { ...reactDto, investigador_id };
      return await this.reactivosRepository.update(id_reactivo, body);
    } catch (error) {
      throw new HttpException(
        `Occurrió un error al intentar actualizar un registro con id: ${id_reactivo}. Error: ${error}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Actualiza un registro en la tabla mermas_reactivo, según la llave primaria proporcionada,
   * y actualizar los datos especificados. De preferencia, no traer columnas vacías
   * al body de datos.
   * @param id_merma Llave primaria del registro en mermas_reactivo a actualizar
   * @param mermaReactivoDto Body de los datos a actualizar
   * @returns Registro actualizado, objeto tipo reactivos.
   */
  async upMermaReactivo(
    id_merma: number,
    mermaReactivoDto: UpMermaReactivoDto,
  ) {
    try {
      let reactivo_id: Reactivos | null;
      const mermaReactivo = await this.mermasReactivosRepository.findOne({
        where: { id_merma: id_merma },
      });
      if (mermaReactivo) {
        if (mermaReactivoDto.reactivo_id) {
          reactivo_id = await this.reactivosRepository
            .findOneOrFail({
              where: { id_reactivo: mermaReactivoDto.reactivo_id },
            })
            .catch(() => {
              throw new HttpException(
                `Reactivo no encontrado`,
                HttpStatus.NOT_FOUND,
              );
            });
        }

        if (reactivo_id !== null) {
          const body = { ...mermaReactivoDto, reactivo_id };
          const crMermaReactivo =
            await this.mermasReactivosRepository.create(body);
          return await this.mermasReactivosRepository.update(
            id_merma,
            crMermaReactivo,
          );
        } else {
          const reactivo = mermaReactivo.reactivo_id;
          const body = { ...mermaReactivoDto, reactivo_id: reactivo };
          const crMermaReactivo =
            await this.mermasReactivosRepository.create(body);
          return await this.mermasReactivosRepository.update(
            id_merma,
            crMermaReactivo,
          );
        }
      }
    } catch (error) {
      throw new HttpException(
        `Occurrió un error al intentar actualizar un registro con id: ${id_merma}. Error: ${error}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Actualiza la columna estado a inactivo/no_especificado, es decir, reactiva o inactiva
   * un registro en reactivos
   * @param id_reactivo Llave primaria del reactivo a desactivar/reactivar
   * @returns Registro inactivo, reactivado
   */
  async reacDesReactivo(id_reactivo: number) {
    try {
      const reactF = await this.reactivosRepository.findOne({
        where: { id_reactivo: id_reactivo },
      });

      if (!reactF) {
        throw new HttpException(
          `No se encontró el registro en reactivos con id ${id_reactivo} a reactivar/desactivar en la BD`,
          HttpStatus.NOT_FOUND,
        );
      }
      //Si el reactivo está inactivo, lo reactivo asignando no especificado
      if (reactF.estado === EstadoReactivo.inactivo) {
        return await this.reactivosRepository.update(id_reactivo, {
          estado: EstadoReactivo.no_especificado,
        });
        //De lo contrario, cambia el reactivo en estado inactivo
      } else {
        return await this.reactivosRepository.update(id_reactivo, {
          estado: EstadoReactivo.inactivo,
        });
      }
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar reactivar/desactivar un registro en reactivos con id: ${id_reactivo}. Error: ${error}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Esta función se ejecuta automáticamente cada día a las 8am, definido en el cron
   * Se encarga de cambiar el estado de cada registro en la tabla de reactivos
   * en base a las siguientes indicaciones:
   *  ** Si el 70% de la cantidad total > cantidad utilizada en soluciones, cambia/mantiene
   *    estado a Disponible.
   *  ** Si el 70% de la cantidad total < cantidad utilizada y es menor a
   *     al 95% de la cantidad total, cambia/mantiene estado a Por agotarse
   *  ** Si sobrepasa del 95%, cambia el estado a agotado, debe registrar la fecha termino y merma
   *
   * @returns Registros con estado actualizado, emite por medio del gateway Server lo siguiente:
   * id_cr_min: number;
   * nuevoEstado: string;
   * numero_trazabilidad: string;
   */
  @Cron(CronExpression.EVERY_DAY_AT_8AM)
  async checarEstadoReactivos() {
    const reactivos = await this.reactivosRepository.find();
    let sumCantidadUtilizada: number = 0;
    for (const reactivo of reactivos) {
      let nuevoEstado: EstadoReactivo = EstadoReactivo.no_especificado;
      const salidas_reactivo = await this.salidasReactivoRepository.find({
        where: { reactivo_id: reactivo },
      });
      for (const salida of salidas_reactivo) {
        sumCantidadUtilizada += salida.cantidad_utilizada;
      }

      if ((reactivo.cantidad * 70) / 100 >= sumCantidadUtilizada) {
        nuevoEstado = EstadoReactivo.disponible;
      } else if (
        (reactivo.cantidad * 70) / 100 < sumCantidadUtilizada &&
        sumCantidadUtilizada < (reactivo.cantidad * 95) / 100
      ) {
        nuevoEstado = EstadoReactivo.por_agotarse;
      } else nuevoEstado = EstadoReactivo.agotado;

      if (reactivo.estado !== nuevoEstado) {
        reactivo.estado = nuevoEstado;
        await this.reactivosRepository.save(reactivo);
      }
      if (
        reactivo.estado === EstadoReactivo.por_agotarse ||
        reactivo.estado === EstadoReactivo.agotado
      ) {
        this.gatewayReactivos.notifyEstadoChange({
          id_reactivo: reactivo.id_reactivo,
          nuevoEstado: nuevoEstado,
          nombre_reactivo: reactivo.nombre_reactivo,
        });
      }
    }
  }
}
