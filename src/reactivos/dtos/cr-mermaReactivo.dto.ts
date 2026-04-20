import { Type } from 'class-transformer';
import { IsDate, IsNumber, IsOptional, IsString } from 'class-validator';

export class CrMermaReactivoDto {
  @IsNumber()
  cantidad_merma: number;

  @IsString()
  unidad: string;

  //Traer la llave primaria del reactivo, el back se encarga del resto
  @IsNumber()
  reactivo_id: number;

  @Type(() => Date)
  @IsDate()
  fecha_termino: Date;

  @IsOptional()
  @IsString()
  observaciones: string;
}
