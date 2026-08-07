import { Module } from '@nestjs/common';
import { CheckblockpointService } from './checkblockpoint.service';
import { CheckblockpointController } from './checkblockpoint.controller';
import { CheckblockPointProviders } from './checkblockpoint.provider';
import { DatabaseModule } from 'src/database/database.module';
import { ScheduleModule } from '@nestjs/schedule'
import { BlockchainModule } from 'src/blockchain/blockchain.module';
import { DepositedHistoryModule } from 'src/deposited-history/deposited-history.module';

@Module({
  imports: [
    DatabaseModule,
    BlockchainModule,
    DepositedHistoryModule,
    ScheduleModule.forRoot()
  ],
  controllers: [CheckblockpointController],
  providers: [
    ...CheckblockPointProviders,
    CheckblockpointService
  ],
  exports: [...CheckblockPointProviders]
})
export class CheckblockpointModule {}