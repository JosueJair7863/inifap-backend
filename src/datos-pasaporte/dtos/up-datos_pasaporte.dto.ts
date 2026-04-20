import { PartialType } from '@nestjs/mapped-types';
import { CreateDatosPasaporteDto } from './cr-datos_pasaporte.dto';

export class UpDatosPasaporteDto extends PartialType(CreateDatosPasaporteDto) {}
