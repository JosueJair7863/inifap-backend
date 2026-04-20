import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  Protocolos,
  TipoMant,
} from '../entities/historial-matentenimiento.entity';

export class CrHistMantDto {
  @IsOptional()
  @IsString()
  observaciones: string;

  @IsOptional()
  @IsString()
  descripcion: string;

  @IsNotEmpty()
  @IsEnum(Protocolos)
  protocolo: Protocolos;

  @IsNotEmpty()
  @IsEnum(TipoMant)
  tipo: TipoMant;

  /**
   * Traer las llaves primarias (no de id), el back se encarga
   * de buscar los registros en la bd
   */
  @IsNumber()
  responsable_id: number;

  @IsNumber()
  planta_id: number;
}
