import { Inject, Injectable } from '@nestjs/common';
import { Between, Repository } from 'typeorm';
import { DepositedHistory } from './entities/deposited-history.entity';
import { CreateDepositedHistoryDto } from './dto/create-deposited-history.dto';
import { UpdateDepositedHistoryDto } from './dto/update-deposited-history.dto';
import { DEPOSITED_HISTORY_REPOSITORY } from 'src/utils/constants';

@Injectable()
export class DepositedHistoryService {
  // create(createDepositedHistoryDto: CreateDepositedHistoryDto) {
  //   return 'This action adds a new depositedHistory';
  // }

  constructor(
    @Inject(DEPOSITED_HISTORY_REPOSITORY)
    private readonly depositedHistoryRepository: Repository<DepositedHistory>,
  ) {}

  async findAll(): Promise<DepositedHistory[]> {
    // return `This action returns all depositedHistory`;
    return await this.depositedHistoryRepository.find();
  }


  async getListWithBlockNumberRange({startBlock, endBlock}: {startBlock: number, endBlock: number}) {
    const res = await this.depositedHistoryRepository.find({
      where: { block_number: Between(startBlock, endBlock) }
    })
    console.log('getListWithBlockNumberRange===', res)
    return res
  }

  // findOne(id: number) {
  //   return `This action returns a #${id} depositedHistory`;
  // }

  // update(id: number, updateDepositedHistoryDto: UpdateDepositedHistoryDto) {
  //   return `This action updates a #${id} depositedHistory`;
  // }

  // remove(id: number) {
  //   return `This action removes a #${id} depositedHistory`;
  // }
}
