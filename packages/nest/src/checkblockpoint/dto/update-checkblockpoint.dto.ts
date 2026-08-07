import { PartialType } from '@nestjs/mapped-types';
import { CreateCheckblockpointDto } from './create-checkblockpoint.dto';

export class UpdateCheckblockpointDto extends PartialType(CreateCheckblockpointDto) {}
