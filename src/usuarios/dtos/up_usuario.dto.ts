import { CrearUsuarioDto } from './crear_usuario.dto';
import { PartialType } from '@nestjs/mapped-types';

export class UpUsuarioDTO extends PartialType(CrearUsuarioDto) {}
