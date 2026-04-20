import { PartialType } from '@nestjs/mapped-types';
import { Cr_crecimiento_minimoDTO } from './Cr_crecimiento-minimo.dto';

export class UpCrecimientoMinimoDTO extends PartialType(
  Cr_crecimiento_minimoDTO,
) {}
