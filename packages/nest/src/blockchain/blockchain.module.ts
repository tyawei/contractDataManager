import { Module } from "@nestjs/common";
import { BlockchainService } from "./blockchain.service";
import { DepositedHistoryModule } from "src/deposited-history/deposited-history.module";
import { BlockchainController } from "./blockchain.controller";

@Module({
    imports: [DepositedHistoryModule],
    providers: [BlockchainService],
    controllers: [BlockchainController],
    exports: [BlockchainService]
})

export class BlockchainModule {}