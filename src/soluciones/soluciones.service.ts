/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EstadoSolucion, Soluciones } from './entities/soluciones.entity';
import { In, Repository, UpdateResult } from 'typeorm';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Reactivos } from 'src/reactivos/entities/reactivos.entity';
import { CrSolucionDto } from './dtos/cr-solucion.dto';
import { UpSolucionDto } from './dtos/up-solucion.dto';
import { Salidas_reactivo } from './entities/salidas_reactivo.entity';
import { SalidaReactivoDto } from './dtos/cr-salida_reactivo.dto';

export type Soluciones_con_reactivos = {
  solucion_id: Soluciones;
  //El back está arreglado para que arroje los registros de salidas_reactivos
  //en el mismo objeto que de soluciones, para mayor facilidad de manejo en el front
  reactivo_id: Reactivos[];
  //Estas cantidades deben estar relacionadas al reactivo utilizado
  //Este registro se recupera de la tabla salidas_reactivos, el back se encargará de arrojar
  //este objeto de números relacionados para mayor fácil acceso en el front
  cantidades_utilizadas: number[];
};

@Injectable()
export class SolucionesService {
  constructor(
    @InjectRepository(Soluciones)
    private readonly solucionesRepository: Repository<Soluciones>,
    @InjectRepository(Usuarios)
    private readonly usuariosRepository: Repository<Usuarios>,
    @InjectRepository(Reactivos)
    private readonly reactivosRepository: Repository<Reactivos>,
    @InjectRepository(Salidas_reactivo)
    private readonly salidasReactivoRepository: Repository<Salidas_reactivo>,
  ) {}

  /**
   * Retorna todas las soluciones en la bd dentro de un arreglo, con el type
   * Soluciones (revizar types.ts)
   * @returns Un arreglo con todas las soluciones registradas en la bd
   */
  async getSoluciones(): Promise<Soluciones[]> {
    try {
      const solF = await this.solucionesRepository.find({
        relations: { responsable_id: true },
      });

      if (solF.length === 0) {
        throw new HttpException(
          `No se encontraron soluciones registradas.`,
          HttpStatus.NOT_FOUND,
        );
      }
      return solF;
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar obtener los registros de soluciones en la bd: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Retorna todas las salidas reactivo en la bd dentro de un arreglo, con el type
   * Salidas_reactivo (revizar types.ts)
   * @returns Un arreglo con todas las salidas registradas en la bd
   */
  async getSalidasReactivo(id_solucion: number): Promise<Salidas_reactivo[]> {
    try {
      const solF = await this.salidasReactivoRepository.find({
        where: { solucion_id: { id_solucion: id_solucion } },
        relations: { reactivo_id: true, solucion_id: true },
      });

      if (solF.length === 0) {
        throw new HttpException(
          `No se encontraron soluciones registradas.`,
          HttpStatus.NOT_FOUND,
        );
      }
      return solF;
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar obtener los registros de soluciones en la bd: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Retorna la solucion en conjunto con sus salidas, con el objetivo de que se ajuste
   * con el type del front para soluciones
   * @param id_solucion Solucion a consultar sus salidas de reactivos
   */
  async getSolucionesConReactivos(id_solucion: number) {
    try {
      const solF = await this.solucionesRepository.findOne({
        where: { id_solucion: id_solucion },
        relations: { responsable_id: true },
      });

      if (!solF) {
        throw new HttpException(
          `No se encontraron soluciones registradas.`,
          HttpStatus.NOT_FOUND,
        );
      }
      const salidasReactivo = await this.salidasReactivoRepository.find({
        where: { solucion_id: { id_solucion: id_solucion } },
        relations: { reactivo_id: true },
      });

      const body: Soluciones_con_reactivos = {
        solucion_id: solF,
        reactivo_id: salidasReactivo.map((r) => {
          return r.reactivo_id;
        }),
        cantidades_utilizadas: salidasReactivo.map((c) => {
          return c.cantidad_utilizada;
        }),
      };

      return body;
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar obtener los registros de soluciones en la bd: ${error}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Crea un registro en la tabla de soluciones en la bd.
   * Por cada solución, se requieren uno o más reactivos en la solución, estas salidas de reactivos
   * deben ser registradas y relacionadas con la solución mediante la tabla salidas_reactivo
   * @param solucionDto Datos a registrar de la solucion. reactivo_id y responsable_id vienen
   * como numeros, los objetos se encuentran en la funcion mediante las llaves primarias.
   * @returns Objeto de solucion creado en la bd. Utilizar type Solucion para manejarlo
   */
  async crearSolucion(solucionDto: CrSolucionDto): Promise<Salidas_reactivo[]> {
    try {
      console.log(solucionDto);
      // ** Busca las relaciones **
      const reactivosArray: Reactivos[] = await this.reactivosRepository.find({
        where: { id_reactivo: In(solucionDto.reactivos) },
      });

      const responsable: Usuarios = await this.usuariosRepository.findOne({
        where: { id_usuario: solucionDto.responsable_id },
      });

      if (!reactivosArray || reactivosArray.length === 0) {
        throw new HttpException(
          `No se encontraron los reactivos en la BD con ids: ${solucionDto.reactivos}`,
          HttpStatus.NOT_FOUND,
        );
      }
      if (!responsable) {
        throw new HttpException(
          `No se encontró el usuario con id ${solucionDto.responsable_id} a relacionar en la BD`,
          HttpStatus.NOT_FOUND,
        );
      }
      //** Construye el objeto con las relaciones construidas */

      const {
        reactivos,
        cantidades_utilizadas,
        responsable_id,
        ...restoSolucionDto
      } = solucionDto;
      const bodySolucion = {
        ...restoSolucionDto,
        responsable_id: responsable,
        estado: EstadoSolucion.activo,
      };

      const solucionCr = this.solucionesRepository.create(bodySolucion);
      const solucion = await this.solucionesRepository.save(solucionCr);

      //Se ha registrado la solución, ahora sigue registrar las relaciones de los reactivos
      //con la solución en salidas_reactivo.

      const salidas = reactivosArray.map((reactivo, index) => {
        return this.salidasReactivoRepository.create({
          solucion_id: solucion,
          reactivo_id: reactivo,
          cantidad_utilizada: cantidades_utilizadas[index],
        });
      });

      await this.salidasReactivoRepository.save(salidas);

      return this.salidasReactivoRepository.find({
        where: { solucion_id: { id_solucion: solucion.id_solucion } },
        relations: { reactivo_id: true, solucion_id: true },
      });
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar crear un registro en reactivos: ${error}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Actualiza un registro en la tabla soluciones según el id primario proporcionado.
   * Si se actualiza responsable y/o reactivo, buscar las relaciones dentro de la función
   * Además, actualiza las relaciones que tenga entre reactivos y soluciones en la tabla
   * salidas_reactivo
   * NO TRAER CAMPOS NULOS, si hay campos que no se van a cambiar, solo traer los datos
   * anteriores
   * @param id_solucion Llave primaria de la solución a actualizar
   * @param solucionDto Cuerpo de datos a actualizar del reactivo
   * @returns Solucion actualizada
   */
  async upSolucion(id_solucion: number, solucionDto: UpSolucionDto) {
    try {
      let reactivosArray: Reactivos[] | null = null;
      let responsable: Usuarios | null = null;

      if (solucionDto.reactivos && solucionDto.reactivos.length !== 0) {
        reactivosArray = await this.reactivosRepository.find({
          where: { id_reactivo: In(solucionDto.reactivos) },
        });

        if (!reactivosArray || reactivosArray.length === 0) {
          throw new HttpException(
            `No se encontraron los reactivos con id: ${solucionDto.reactivos}`,
            HttpStatus.NOT_FOUND,
          );
        }
      }

      if (solucionDto.responsable_id) {
        responsable = await this.usuariosRepository.findOne({
          where: { id_usuario: solucionDto.responsable_id },
        });

        if (!responsable) {
          throw new HttpException(
            `No se encontró el usuario responsable con id ${solucionDto.responsable_id}`,
            HttpStatus.NOT_FOUND,
          );
        }
      }

      const {
        reactivos,
        cantidades_utilizadas,
        responsable_id,
        ...restoSolucionDto
      } = solucionDto;
      const bodySolucion = { ...restoSolucionDto, responsable };

      await this.solucionesRepository.update(id_solucion, bodySolucion);
      const solucion = await this.solucionesRepository.findOneOrFail({
        where: { id_solucion },
      });

      //Aquí se actualizó la solución ahora sigue actualizar los reactivos
      //utilizados (si aplica)
      if (reactivosArray.length !== 0 || reactivosArray !== null) {
        const reactivosAEliminar = await this.salidasReactivoRepository.find({
          where: { solucion_id: solucion },
        });
        await this.salidasReactivoRepository.delete(
          reactivosAEliminar.map((reac) => {
            return reac.id_salida;
          }),
        );

        const salidas = reactivosArray.map((reactivo, index) => {
          return this.salidasReactivoRepository.create({
            solucion_id: solucion,
            reactivo_id: reactivo,
            cantidad_utilizada: cantidades_utilizadas[index],
          });
        });

        await this.salidasReactivoRepository.save(salidas);

        return this.salidasReactivoRepository.find({
          where: { solucion_id: solucion },
        });
      }
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar actualizar el registro con id ${id_solucion}: ${error}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  async desReacSolucion(id_solucion: number): Promise<UpdateResult> {
    try {
      const solF = await this.solucionesRepository.findOne({
        where: { id_solucion: id_solucion },
      });

      if (!solF) {
        throw new HttpException(
          `No se encontró el registro en soluciones con id ${id_solucion} a reactivar/desactivar en la BD`,
          HttpStatus.NOT_FOUND,
        );
      }

      if (solF.estado === EstadoSolucion.activo) {
        return await this.solucionesRepository.update(id_solucion, {
          estado: EstadoSolucion.inactivo,
        });
      } else {
        return await this.solucionesRepository.update(id_solucion, {
          estado: EstadoSolucion.activo,
        });
      }
    } catch (error) {
      throw new HttpException(
        `Ocurrió un error al intentar reactivar/desactivar un registro de soluciones con id: ${id_solucion}. Error: ${error}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
