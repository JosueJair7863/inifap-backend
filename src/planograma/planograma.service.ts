import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Planograma } from './entities/planograma.entity';
import { DeleteResult, Repository, UpdateResult } from 'typeorm';
import { CrCeldaDto } from './dtos/cr_celda.dto';
import { UpCeldaDto } from './dtos/up_celda.dto';

@Injectable()
export class PlanogramaService {
  constructor(
    @InjectRepository(Planograma)
    private readonly planogramaRepository: Repository<Planograma>,
  ) {}

  /**
   * Retorna todas las celdas almacenadas en la base de datos
   * @returns Arreglo de celdas almacenadas en la bd
   */
  async getCeldas(): Promise<Planograma[]> {
    try {
      const planF = await this.planogramaRepository.find();
      if (!planF) {
        throw new HttpException(
          `No se encontraron los planogramas`,
          HttpStatus.NOT_FOUND,
        );
      }

      return planF;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        `Ocurrió un error al intentar obtener los planogramas`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Obtiene una celda según la llave primaria especificada
   * @param id_celda Llave primaria de la celda a obtener
   * @returns Celda especifica por llave primaria
   */
  async getCelda(id_celda: number): Promise<Planograma> {
    try {
      const planF = await this.planogramaRepository.findOne({
        where: { id_celda: id_celda },
      });
      if (!planF) {
        throw new HttpException(
          `No se encontraron los planogramas`,
          HttpStatus.NOT_FOUND,
        );
      }
      return planF;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        `Ocurrió un error al intentar obtener la celda`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Registra una celda dentro de la bd en la tabla planograma
   * @param celdaDto Cuerpo de datos para registrar la elda
   * @returns Celda registrada en la bd
   */
  async crCelda(celdaDto: CrCeldaDto): Promise<Planograma> {
    try {
      const crCelda = this.planogramaRepository.create(celdaDto);
      const sCelda = await this.planogramaRepository.save(crCelda);
      return sCelda;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        `Ocurrió un error al intentar crear la celda`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Actualiza una celda según la llave primaria de la celda que se especifique
   * @param id_celda Celda a actualizar especificada por la llave primaria
   * @param celdaDto Cuerpo de datos para actualizar la celda correspondiente
   * @returns Celda actualizada
   */
  async upCelda(id_celda: number, celdaDto: UpCeldaDto): Promise<UpdateResult> {
    try {
      const celdaF = await this.planogramaRepository.findOne({
        where: { id_celda: id_celda },
      });
      if (!celdaF) {
        throw new HttpException(
          `No se encontró la celda a actualizar con id ${id_celda}`,
          HttpStatus.NOT_FOUND,
        );
      }

      const upCelda = await this.planogramaRepository.update(
        id_celda,
        celdaDto,
      );

      return upCelda;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        `Ocurrió un error al intentar actualizar la celda con id ${id_celda}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  /**
   * Elimina una celda de la bd según el id de celda que se proporcione
   * @param id_celda Llave primaria de la celda a eliminar
   * @returns Celda eliminada
   */
  async eliminarCelda(id_celda: number): Promise<DeleteResult> {
    try {
      const celdaF = await this.planogramaRepository.findOne({
        where: { id_celda: id_celda },
      });
      if (!celdaF) {
        throw new HttpException(
          `No se encontró la celda a actualizar con id ${id_celda}`,
          HttpStatus.NOT_FOUND,
        );
      }

      const delCelda = await this.planogramaRepository.delete(id_celda);

      return delCelda;
    } catch (error) {
      console.error(error);
      throw new HttpException(
        `Ocurrió un error al intentar eliminar la celda con id ${id_celda}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
