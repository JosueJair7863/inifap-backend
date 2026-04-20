import { Type } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

class RolDto {
  @IsNotEmpty()
  id_rol: number;

  @IsOptional()
  @IsString()
  nombre_rol?: string;

  @IsOptional()
  @IsString()
  descripcion?: string;
}

export class CrearUsuarioDto {
  @IsString()
  nombres: string;

  @IsString()
  apellidos: string;

  @IsString()
  username: string;

  @IsString()
  password: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  telefono?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RolDto)
  rol: RolDto[];
}
