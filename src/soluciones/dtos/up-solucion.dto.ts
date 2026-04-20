import { PartialType } from '@nestjs/mapped-types';
import { CrSolucionDto } from './cr-solucion.dto';

export class UpSolucionDto extends PartialType(CrSolucionDto) {}
