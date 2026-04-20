import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { EstadoReactivo } from '../entities/reactivos.entity';

export class CrReactivoDto {
  @IsString()
  @IsNotEmpty()
  nombre_reactivo: string;

  @IsString()
  @IsNotEmpty()
  lote: string;

  @Type(() => Date)
  @IsDate()
  fecha_caducidad: Date;

  @IsEnum(EstadoReactivo)
  estado: EstadoReactivo;

  @IsNumber()
  @IsNotEmpty()
  cantidad: number;

  @IsString()
  @IsNotEmpty()
  unidad: string;

  @IsString()
  @IsNotEmpty()
  ubicacion: string;

  @IsString()
  @IsOptional()
  observaciones: string;

  @IsString()
  @IsNotEmpty()
  proyecto_asociado: string;

  //Traer solo la llave primaria
  @IsNumber()
  @IsNotEmpty()
  investigador_id: number;
}
