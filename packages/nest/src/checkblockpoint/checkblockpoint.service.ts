import { Injectable, Inject, } from '@nestjs/common';
import { Repository } from 'typeorm'
import { ethers } from 'ethers';
import dotEnv from 'dotenv'
import { CheckBlockPoint } from './entities/checkblockpoint.entity'
import { CHECKBLOCKPOINT_REPOSITORY } from '../utils/constants'
import { CreateCheckblockpointDto } from './dto/create-checkblockpoint.dto';
import { UpdateCheckblockpointDto } from './dto/update-checkblockpoint.dto';
import { Cron, CronExpression } from '@nestjs/schedule'
import { BlockchainService } from 'src/blockchain/blockchain.service';
import { DepositedHistoryService } from 'src/deposited-history/deposited-history.service';
import { diffDepositedChainAndHistoryData } from '../utils/util'

dotEnv.config()

interface IUpdate {
  event_name: string;
  contract_address: string
}

@Injectable()
export class CheckblockpointService {

  private readonly provider: ethers.JsonRpcProvider;
  private readonly event_name = 'Deposited'
  private readonly contract_address = process.env.CONTRACT_ADDRESS || ''

  constructor(
    @Inject(CHECKBLOCKPOINT_REPOSITORY)
    private readonly checkBlockPointRepository: Repository<CheckBlockPoint>,
    @Inject() private readonly blockchainService: BlockchainService,
    @Inject() private readonly depositedHistoryService: DepositedHistoryService
  ) {
    this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL)
  }

  // 对账 deposited 数据表历史logs数据和链上logs 
  // 1.获取上次检查后保存的区块高度和现在链上最新高度，计算要获取区块的范围
  // 2.拉取链上区块范围的数据并解析成和数据表中字段一致，chainLogsList；
  // 3.获取数据库中区块范围的数据 historyList
  // 4.对比
  @Cron(CronExpression.EVERY_10_MINUTES)
  checkDepositedTask() {
    // console.log('log every 5 seconds')
    this.pullCompareDataList() 
  }

  async getDepositedBlockNumberRange() {
    const curBlockNumber = await this.provider.getBlockNumber()
    console.log('curBlockNumber===', curBlockNumber)
    const checkBlockPoint = await this.findOne({
      event_name: this.event_name, contract_address: this.contract_address
    })
    const lastCheckBlockNumber = checkBlockPoint ? checkBlockPoint.last_checkpoint : 0

    // 区块没有增加
    if ( curBlockNumber <= lastCheckBlockNumber ) return null;

    // 20 假定为链的回滚数量; 这里 localhost 本地链暂时不用
    return {
      startBlock: lastCheckBlockNumber + 1,
      endBlock: curBlockNumber,
      // endBlock: curBlockNumber - 20 <= 0 ? curBlockNumber : curBlockNumber
    }
  }

  // 拉取并比较
  async pullCompareDataList() {
    const blockNumberRange = await this.getDepositedBlockNumberRange()

    if (!blockNumberRange) return;

    // 链上logs
    const chainLogsList = await this.blockchainService.getDepositedLogsFromBlocks(blockNumberRange)
    // 数据库logs
    const depositedHistoryList = await this.depositedHistoryService.getListWithBlockNumberRange(blockNumberRange)

    const {missHistoryList, extraHistoryList, missMatchList} = diffDepositedChainAndHistoryData(chainLogsList, depositedHistoryList)
    console.log('missHistoryList===', missHistoryList)
    console.log('extraHistoryList===', extraHistoryList)
    console.log('missMatchList===', missMatchList)

    console.log('blockNumberRange===', blockNumberRange)
    
    // 更新 checkblockpoint
    const checkBlockPoint = await this.findOne({
      event_name: this.event_name, contract_address: this.contract_address
    })    
    let res: any 
    if (checkBlockPoint) {
      res = await this.update(
        {event_name: 'Deposited', contract_address: this.contract_address}, 
        {last_checkpoint: blockNumberRange.endBlock}
      )
    } else {
      const {chainId} = await this.provider.getNetwork()
      const createDto = {
        chain_id: isNaN(Number(chainId)) ? 0 : Number(chainId),
        contract_address: this.contract_address,
        last_checkpoint: blockNumberRange.endBlock,
        event_name: this.event_name
      }

      res = await this.create(createDto)
    }

    if (res) {
      console.log('last_checkpoint is checked===', res)
    }
  }

  async create(createCheckblockpointDto: CreateCheckblockpointDto) {
    const res = this.checkBlockPointRepository.create(createCheckblockpointDto)
    console.log('create_service===', res)
    const result = await this.checkBlockPointRepository.save(res)
    return result
  }

  async findAll() {
    const res = await this.checkBlockPointRepository.find()
    return res
  }

  async findOne({event_name, contract_address}: IUpdate) {
    const res = await this.checkBlockPointRepository.findOne({
      where: { event_name, contract_address }
    })
    return res
  }

  async update({event_name, contract_address}: IUpdate, updateCheckblockpointDto: UpdateCheckblockpointDto) {
    const res = await this.checkBlockPointRepository.update(
      { event_name, contract_address },
      updateCheckblockpointDto
    )
    return res
  }

  // remove(id: number) {
  //   return `This action removes a #${id} checkblockpoint`;
  // }
}
