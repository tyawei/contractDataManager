import { Controller, Get, Res, UseGuards, } from "@nestjs/common";
import type { Response } from 'express'
import { BlockchainService } from './blockchain.service'
import { JwtAuthGuard } from "src/guards/jwtauth/jwtauth.guard";
import { RoleGuard } from "src/guards/roles/role.guard";
import { Roles } from "src/guards/roles/role.decorator";
import { Role } from "src/guards/roles/role.enum";


@Controller('depositeds')
@Roles(Role.Admin)
@UseGuards(JwtAuthGuard, RoleGuard)
export class BlockchainController {

    constructor(
        private readonly blockchainService: BlockchainService
    ) {}

    @Get('getLogs')
    async getDepositedLogs(@Res() res: Response) {
        // 本地测试暂时写 0-20个区块
        const results = await this.blockchainService.getDepositedLogsFromBlocks(
            {startBlock: 0, endBlock: 20}
        );
        console.log('results=====', results)
        res.json(results)
    }

}