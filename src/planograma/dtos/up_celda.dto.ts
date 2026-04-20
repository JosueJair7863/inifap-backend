import { PartialType } from '@nestjs/mapped-types';
import { CrCeldaDto } from './cr_celda.dto';

export class UpCeldaDto extends PartialType(CrCeldaDto) {}
