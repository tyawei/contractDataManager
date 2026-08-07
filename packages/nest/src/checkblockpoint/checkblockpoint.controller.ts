import { Controller, Get, Post, Body, Patch, Param, Delete, Res } from '@nestjs/common';
import type { Response } from 'express';
import path from 'path';
import { CheckblockpointService } from './checkblockpoint.service';
import { CreateCheckblockpointDto } from './dto/create-checkblockpoint.dto';
import { UpdateCheckblockpointDto } from './dto/update-checkblockpoint.dto';

@Controller('checkblockpoint')
export class CheckblockpointController {
  constructor(private readonly checkblockpointService: CheckblockpointService) {}

  @Post('create')
  async create(@Body() createCheckblockpointDto: CreateCheckblockpointDto) {
    return await this.checkblockpointService.create(createCheckblockpointDto);
  }

  @Get('list')
  async findAll() {
    return await this.checkblockpointService.findAll();
  }

  @Get('/:contract_address/:event_name')
  async findOne(
    @Param('contract_address') contract_address: string, 
    @Param('event_name') event_name: string
  ) {
    return await this.checkblockpointService.findOne({ contract_address, event_name });
  }

  // @Post('/:contract_address/:event_name')
  @Post('update')
  async update(
    // @Param('contract_address') contract_address: string, 
    // @Param('event_name') event_name: string,    
    @Body() updateCheckblockpointDto: UpdateCheckblockpointDto
  ) {
    return await this.checkblockpointService.update(
      { 
        contract_address: updateCheckblockpointDto.contract_address || '', 
        event_name: updateCheckblockpointDto.event_name || ''
      }, 
      updateCheckblockpointDto
    );
  }

  @Get('/static')
  renderHtml(@Res() res: Response) {
    res.sendFile(path.join(__dirname, '../../static/index.html'))
    // res.sendFile(__dirname + './static/index.html')
  }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.checkblockpointService.remove(+id);
  // }
}
