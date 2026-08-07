import { PartialType } from '@nestjs/mapped-types';
import { CreateDepositedHistoryDto } from './create-deposited-history.dto';

export class UpdateDepositedHistoryDto extends PartialType(CreateDepositedHistoryDto) {}
