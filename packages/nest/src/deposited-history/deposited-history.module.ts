import { Module } from '@nestjs/common';
import { DepositedHistoryService } from './deposited-history.service';
import { DepositedHistoryController } from './deposited-history.controller';
import { DatabaseModule } from 'src/database/database.module';
import { depositedHistoryProviders } from './deposited-history.providers';

@Module({
  imports: [DatabaseModule],
  controllers: [DepositedHistoryController],
  providers: [
    ...depositedHistoryProviders,
    DepositedHistoryService
  ],
  // 在blockchainmodule 需要注入 Repository<DepositedHistory>
  // 这里导出供使用，否则blockchainService如果使用Repository会报错
  exports: [
    ...depositedHistoryProviders,
    DepositedHistoryService
  ]
})
export class DepositedHistoryModule {}
