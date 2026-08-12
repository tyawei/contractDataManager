import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { DepositedHistoryService } from './deposited-history.service';
import { BlockchainService } from '../blockchain/blockchain.service'

import { CreateDepositedHistoryDto } from './dto/create-deposited-history.dto';
import { UpdateDepositedHistoryDto } from './dto/update-deposited-history.dto';
import { Roles } from 'src/guards/roles/role.decorator';
import { Role } from 'src/guards/roles/role.enum';
import { JwtAuthGuard } from 'src/guards/jwtauth/jwtauth.guard';
import { RoleGuard } from 'src/guards/roles/role.guard';

@Roles(Role.Admin)
@UseGuards(JwtAuthGuard, RoleGuard)
@Controller('depositeds')
export class DepositedHistoryController {

  constructor(
    private readonly depositedHistoryService: DepositedHistoryService,
  ) {}

  // @Post()
  // create(@Body() createDepositedHistoryDto: CreateDepositedHistoryDto) {
  //   return this.depositedHistoryService.create(createDepositedHistoryDto);
  // }

  @Get('queryHistory')
  async findAll() {
    return await this.depositedHistoryService.findAll();
  }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.depositedHistoryService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateDepositedHistoryDto: UpdateDepositedHistoryDto) {
  //   return this.depositedHistoryService.update(+id, updateDepositedHistoryDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.depositedHistoryService.remove(+id);
  // }
}
