import { Type } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CrSolucionDto {
  @IsString()
  nombre_solucion: string;

  @IsString()
  concentracion: string;

  @IsNumber()
  cantidad_preparada: number;

  @IsString()
  unidad: string;

  @IsNumber()
  ph: number;

  @Type(() => Date)
  @IsDate()
  fecha_preparacion: Date;

  @IsString()
  ubicacion: string;

  @IsString()
  @IsOptional()
  observaciones: string;

  @IsString()
  lote: string;

  /**
   * Traer la llave primaria del usuario a relacionar con el registro de la solucion
   * El back se encargará de encontrar y relacionar el objeto con el registro nuevo
   */
  @IsNumber()
  @IsNotEmpty()
  responsable_id: number;

  /**
   * Arreglo que contenga las llaves primarias de las salidas de reactivos a registrar
   * (Cada solución, le corresponden varios reactivos)
   */
  @IsNumber({}, { each: true })
  @IsArray()
  reactivos: number[];

  /**
   * Arreglo que contenga las cantidades utilzadas por cada reactivo
   * (Cada cantidad coresponde a un reactivo)
   */
  @IsNumber({}, { each: true })
  @IsArray()
  cantidades_utilizadas: number[];
}
