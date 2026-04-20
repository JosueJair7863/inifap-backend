import { PartialType } from '@nestjs/mapped-types';
import { CrHistMantDto } from './cr-hm.dto';

export class UpHistMantDto extends PartialType(CrHistMantDto) {}
