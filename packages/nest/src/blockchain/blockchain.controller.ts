import { Controller, Get, Res, } from "@nestjs/common";
import type { Response } from 'express'
import { BlockchainService } from './blockchain.service'


@Controller()
export class BlockchainController {

    constructor(
        private readonly blockchainService: BlockchainService
    ) {}

    @Get('/depositeds/getLogs')
    async getDepositedLogs(@Res() res: Response) {
        const results = await this.blockchainService.getDepositedLogsFromBlocks({startBlock: 0, endBlock: 20});
        console.log('results=====', results)
        res.json(results)
    }

}