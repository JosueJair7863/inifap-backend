import { PartialType } from '@nestjs/mapped-types';
import { CrImgUsDto } from './cr-imgus.dto';

export class UpImgUsDto extends PartialType(CrImgUsDto) {}
