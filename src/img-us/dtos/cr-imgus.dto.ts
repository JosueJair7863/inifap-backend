import { IsNumber, IsString } from 'class-validator';

export class CrImgUsDto {
  @IsString()
  ruta_img: string;
  @IsNumber()
  usuario_id: number;
}
