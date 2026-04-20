import { PartialType } from '@nestjs/mapped-types';
import { CrCortoPlazoDto } from './cr_corto-plazo.dto';

export class UpCortoPlazoDto extends PartialType(CrCortoPlazoDto) {}
