import { PartialType } from '@nestjs/mapped-types';
import { CrMermaReactivoDto } from './cr-mermaReactivo.dto';

export class UpMermaReactivoDto extends PartialType(CrMermaReactivoDto) {}
