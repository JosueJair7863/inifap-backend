import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsEnum,
  IsDate,
  IsOptional,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  Grado_peligro_red_list,
  Grado_peligro_nom059,
  UsosEnum,
} from '../entities/datos-pasaporte.entity';

export class CreateDatosPasaporteDto {
  @IsNotEmpty()
  @IsString()
  numero_trazabilidad: string;

  @IsNotEmpty()
  @IsString()
  etiqueta: string;

  @IsOptional()
  @IsString()
  numero_previo_CNRG: string;

  @IsNotEmpty()
  @IsString()
  familia: string;

  @IsNotEmpty()
  @IsString()
  genero: string;

  @IsNotEmpty()
  @IsString()
  especie: string;

  @IsOptional()
  @IsString()
  subespecie: string;

  @IsOptional()
  @IsString()
  variedad: string;

  @IsOptional()
  @IsString()
  raza: string;

  @IsOptional()
  @IsString()
  madre: string;

  @IsOptional()
  @IsString()
  padre: string;

  @IsNotEmpty()
  @IsString()
  nombre_comun: string;

  @IsNotEmpty()
  @IsString()
  nombre_cientifico: string;

  @IsOptional()
  @IsString()
  localidad: string;

  @IsNotEmpty()
  @IsNumber()
  latitud: number;

  @IsNotEmpty()
  @IsNumber()
  longitud: number;

  @IsNotEmpty()
  @IsString()
  municipio: string;

  @IsNotEmpty()
  @IsString()
  estado: string;

  @IsNotEmpty()
  @IsString()
  pais: string;

  @IsNotEmpty()
  @IsString()
  colector: string;

  @IsNotEmpty()
  @Type(() => Date)
  @IsDate()
  fecha_colecta: Date;

  @IsNotEmpty()
  @IsString()
  tipo_muestra: string;

  @IsNotEmpty()
  @IsString()
  unidad: string;

  @IsNotEmpty()
  @IsNumber()
  cantidad: number;

  @IsNotEmpty()
  @IsString()
  viabilidad: string;

  @Type(() => Boolean)
  @IsBoolean()
  ingreso_coleccion: boolean;

  @IsNotEmpty()
  @Type(() => Date)
  @IsDate()
  fecha_ingreso_coleccion: Date;

  @IsNotEmpty()
  @Type(() => Date)
  @IsDate()
  fecha_recepcion: Date;

  @IsOptional()
  @IsString()
  observaciones: string;

  @IsOptional()
  @IsString()
  caracterizacion: string;

  @IsNotEmpty()
  @IsString()
  esquema_deposito: string;

  @IsNotEmpty()
  @IsString()
  subsistema: string;

  @IsOptional()
  @IsEnum(Grado_peligro_red_list)
  grado_peligro_red_list: Grado_peligro_red_list;

  @IsOptional()
  @IsEnum(Grado_peligro_nom059)
  grado_peligro_nom059: Grado_peligro_nom059;

  @IsNotEmpty()
  @IsString()
  @IsEnum(UsosEnum)
  uso: UsosEnum;

  @IsOptional()
  @IsString()
  proyecto_asociado: string;
}
