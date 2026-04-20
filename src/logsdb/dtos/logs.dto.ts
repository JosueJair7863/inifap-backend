import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CrLogDto {
  @IsNotEmpty()
  @IsString()
  usuario: string;

  @IsNotEmpty()
  @IsString()
  accion: string;

  @IsNotEmpty()
  @IsString()
  descripcion: string;

  @IsNotEmpty()
  @IsString()
  modulo: string;

  @IsOptional()
  @IsString()
  justificacion: string;
}
