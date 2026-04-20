import { PartialType } from '@nestjs/mapped-types';
import { CrCrioDto } from './cr-criopreservacion.dto';

export class UpCrioDto extends PartialType(CrCrioDto) {}
