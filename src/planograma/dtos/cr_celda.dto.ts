import { IsNotEmpty, IsString } from 'class-validator';

export class CrCeldaDto {
  @IsNotEmpty()
  @IsString()
  cuarto: string;

  @IsNotEmpty()
  @IsString()
  anaquel: string;

  @IsNotEmpty()
  @IsString()
  sector: string;

  @IsNotEmpty()
  @IsString()
  fila: string;

  @IsNotEmpty()
  @IsString()
  no_celda: string;
}
