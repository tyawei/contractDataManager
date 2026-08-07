import { ethers } from 'ethers';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { getLogs, listenerUtil } from './listenerUtil';
import { abi, usdtAbi } from './abi';
import { DEPOSITED_HISTORY_REPOSITORY } from '../utils/constants'
import { DepositedHistory } from '../deposited-history/entities/deposited-history.entity'
import dotEnv from 'dotenv'
import { Repository } from 'typeorm';

dotEnv.config()

@Injectable()
export class BlockchainService implements OnModuleInit {
    // 每次延迟获取的区块范围（这里数字较少，便于模拟本地测试产生的区块数，实际业务写<1000）
    private blockRange = 10;

    private depositedIface: ethers.Interface;
    private provider: ethers.JsonRpcProvider;
    private wsProvider: ethers.WebSocketProvider;
    private depositedTopic: string;

    private readonly address = process.env.CONTRACT_ADDRESS || '';

    private readonly eventName = 'Deposited';

    constructor(
        @Inject(DEPOSITED_HISTORY_REPOSITORY)
        private readonly depositedHistoryRepository: Repository<DepositedHistory>

    ) {
        this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL || '');
        this.wsProvider = new ethers.WebSocketProvider(process.env.WS_RPC_URL || '');
        this.depositedIface = new ethers.Interface(abi);
        this.depositedTopic = this.depositedIface.getEvent(this.eventName)?.topicHash || ''
        // const usdtDecimals = await new ethers.Contract(process.env.TOKEN_ADDRESS || '', usdtAbi, this.provider).decimals() || 6;
    }

    onModuleInit() {
        this.listenDeposited()
    }

    fmtDepositedLog(log) {
        const [order_id, user_address, token_address, amount, maturity_time, chain_id, block_number, block_timestamp, tx_hash] = log
        return {
            order_id: order_id?.toString(),
            contract_address: this.address,
            user_address,
            token_address,
            amount: amount? ethers.formatUnits(amount, Number(process.env.TOKEN_DECIMALS || 6)) : '',
            maturity_time: maturity_time?.toString(),
            chain_id: isNaN(Number(chain_id)) ? 0 : Number(chain_id),
            block_number,
            block_timestamp,
            tx_hash
        }
    }    

    async getDepositedLogsFromBlocks({
        startBlock, endBlock
    }: { startBlock: number, endBlock: number }): Promise<any[]> {

        try {
            let curStartBlock = startBlock;
            let parsedLogs: any[] = [];

            while (curStartBlock <= endBlock) {
                let curEndBlock = Math.min(curStartBlock + this.blockRange - 1, endBlock);

                const params = {
                    iface: this.depositedIface,
                    provider: this.provider,
                    data: {
                        address: this.address,
                        fromBlock: curStartBlock,
                        toBlock: curEndBlock,
                        topics: [this.depositedTopic]
                    },
                    eventName: this.eventName,
                }

                const pLogs = await getLogs(params).catch(e => {
                    console.log('getLogs error===', e)

                    // 打出日志记录

                })
                
                if (!pLogs) return parsedLogs;

                parsedLogs = parsedLogs.concat(
                    pLogs.filter(l => l !== null).map(log => this.fmtDepositedLog(log))
                );

                curStartBlock += this.blockRange;

                // 延迟拉取
                await new Promise(r => { setTimeout(r, 200) })
            }

            return parsedLogs;

        } catch(e) {
            console.error('getDepositedLogsFromBlocks=======', e);
            return []
        }
    }

    listenDeposited() {
        listenerUtil({
            wsProvider: this.wsProvider,
            data: {
                address: this.address,
                topics: [this.depositedTopic]
            },
            iface: this.depositedIface,
            eventName: this.eventName,
            callback: async (pLog) => {
                console.log('Listen_Deposited=====', pLog)

                // 入库逻辑
                const parsedLog = this.fmtDepositedLog(pLog)
                // this.depositedHistoryRepository.create
                // this.depositedHistoryRepository.createQueryBuilder
                console.log('parsedLog===', parsedLog)
                const entityExists = await this.depositedHistoryRepository.findOne({
                    where: { tx_hash: parsedLog.tx_hash }
                })
                if (entityExists) {
                    return console.log('this parsedLog already exists===', parsedLog)
                }

                const entity = this.depositedHistoryRepository.create(parsedLog)
                await this.depositedHistoryRepository.save(entity)

                console.log('this parsedLog is saved')
            }
        })
    }

}