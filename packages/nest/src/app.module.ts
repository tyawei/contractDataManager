import { Module } from '@nestjs/common';
import dotenv from 'dotenv';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { DepositedHistoryModule } from './deposited-history/deposited-history.module';
import { BlockchainModule } from './blockchain/blockchain.module';
import { CheckblockpointModule } from './checkblockpoint/checkblockpoint.module';
import { AuthModule } from './Auth/Auth.module'


dotenv.config();



@Module({
  imports: [
    DepositedHistoryModule,
    BlockchainModule,
    CheckblockpointModule,
    AuthModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
