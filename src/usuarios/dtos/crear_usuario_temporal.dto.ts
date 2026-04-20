import { Type } from 'class-transformer';
import { IsDate, IsNotEmpty, IsNumber } from 'class-validator';

export class CrUsuarioTemporalDto {
  @IsNumber() //Optare por el ID directo, en lugar del objeto Usuarios
  usuario_id: number;

  @IsNumber() //Optare por el ID directo, en lugar del objeto Usuarios
  responsable_id: number;

  @IsNotEmpty()
  rol_id: number;

  @IsDate()
  @Type(() => Date)
  fecha_expiracion: Date;
}
