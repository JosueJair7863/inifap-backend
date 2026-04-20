import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { EstadoCortoPlazo } from '../entities/corto-plazo.entity';
import { Type } from 'class-transformer';

export class CrCortoPlazoDto {
  //Mandar llave primaria de la planta, para el registro
  @IsNotEmpty()
  @IsNumber()
  planta_id: number;

  @IsNotEmpty()
  @IsString()
  medio_cultivo: string;

  @IsNotEmpty()
  @IsString()
  concentracion_medio: string;

  @IsNotEmpty()
  @IsString()
  fuente_carbono: string;

  @IsNotEmpty()
  @IsString()
  temperatura_incubacion: string;

  @IsNotEmpty()
  @IsString()
  periodo_conservacion: string;

  @Type(() => Date)
  @IsNotEmpty()
  @IsDate()
  cm_fecha_establecimiento: Date;

  @Type(() => Date)
  @IsNotEmpty()
  @IsDate()
  fecha_ult_inspeccion: Date;

  @Type(() => Date)
  @IsNotEmpty()
  @IsDate()
  fecha_sig_inspeccion: Date;

  @IsNotEmpty()
  @IsNumber()
  no_subcultivos: number;

  @IsNotEmpty()
  @IsString()
  concentracion_fuente_carbono: string;
  //Mandar llave primaria de la celda correspondiente al planograma
  @IsNotEmpty()
  @IsNumber()
  celda_id: number;

  @IsOptional()
  @IsString()
  observaciones: string;

  /**
   * Traer la llave primaria del usuario
   * responsable de manejar la planta
   * bajo este protocolo.
   * El back se encargará de encontrar
   * y manejar el registro del usuario
   */
  @IsNumber()
  responsable_id: number;

  /*
   * La columna estado es un campo es un campo calculado
   * por medio de las columnas fecha_ultima_recuperacion
   * y fecha_sig_recuperacion, por lo tanto, no es indispensable
   * agregarlo en el DTO y queda opcional
   */
  @IsOptional()
  @IsString()
  @IsEnum(EstadoCortoPlazo) //Revisa que el dato enviado coincida con el enum definido
  //El enum se encuentra definido en la entidad de corto_plazo.entity.ts
  estado: EstadoCortoPlazo;

  /**
   * Este dato, no pertenece a la tabla de crecimiento mínimo, si no a la tabla
   * celda_temporal_cr_min, esta tabla está aparte debido a que no siempre tiene una celda temporal
   */
  @IsOptional()
  @IsString()
  celda_temporal: string;
}
