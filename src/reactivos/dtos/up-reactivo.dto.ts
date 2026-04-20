import { PartialType } from '@nestjs/mapped-types';
import { CrReactivoDto } from './cr-reactivo.dto';

export class UpReactivoDto extends PartialType(CrReactivoDto) {}
