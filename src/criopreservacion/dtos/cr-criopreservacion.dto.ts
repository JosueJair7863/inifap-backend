import {
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { EstadoCrio } from '../entities/criopreservacion.entity';
import { Type } from 'class-transformer';

export class CrCrioDto {
  @IsString()
  tecnica: string;

  @IsString()
  tamano_explante: string;

  @IsString()
  medio_precultivo: string;

  @IsString()
  tiempo_precultivo: string;

  @IsString()
  concentracion_suc_precultivo: string;

  @IsString()
  concentracion_alginato: string;

  @IsString()
  concentracion_cloruro: string;

  @IsString()
  tiempo_polimerizacion: string;

  @IsString()
  concentracion_ls: string;

  @IsString()
  tiempo_ls: string;

  @IsString()
  concentracion_sol_recalentamiento: string;

  @IsString()
  tiempo_sol_recalentamiento: string;

  @IsString()
  medio_recuperacion: string;

  @IsString()
  rcv_recuperacion: string;

  @IsString()
  tipo_vitrificacion: string;

  @IsString()
  tiempo_vitrificacion: string;

  @Type(() => Date)
  @IsDate()
  fecha_ultima_recuperacion: Date;

  @Type(() => Date)
  @IsDate()
  fecha_sig_recuperacion: Date;

  @Type(() => Date)
  @IsDate()
  fecha_establecimiento: Date;

  @IsString()
  celda: string;

  @IsOptional()
  @IsString()
  observaciones: string;

  /**
   * Traer la llave primaria de la planta con
   * la que se va a relacionar este registro
   * El backend se encargará de encontrar y
   * manejar el registro complento
   */
  @IsNumber()
  planta_id: number;

  /**
   * Traer la llave primaria del usuario
   * responsable de manejar la planta
   * bajo este protocolo.
   * El back se encargará de encontrar
   * y manejar el registro del usuario
   */
  @IsNumber()
  responsable_id: number;

  /**
   * fecha_establecimiento es un campo autogenerado,
   * por lo tanto, no se inclute en el dto
   *
   * La columna estado es un campo es un campo calculado
   * por medio de las columnas fecha_ultima_recuperacion
   * y fecha_sig_recuperacion, por lo tanto, no es indispensable
   * agregarlo en el DTO y queda opcional
   */
  @IsOptional()
  @IsEnum(EstadoCrio) //Revisa que el dato enviado coincida con el enum definido
  //El enum se encuentra definido en la entidad de criopreservacion.entity.ts
  estado: EstadoCrio;
}
