import { Module } from '@nestjs/common';
import { DepositedHistoryService } from './deposited-history.service';
import { DepositedHistoryController } from './deposited-history.controller';
import { DatabaseModule } from 'src/database/database.module';
import { depositedHistoryProviders } from './deposited-history.providers';
import { APP_GUARD } from '@nestjs/core';
import { RoleGuard } from 'src/guards/roles/role.guard';

@Module({
  imports: [DatabaseModule],
  controllers: [DepositedHistoryController],
  providers: [
    ...depositedHistoryProviders,
    DepositedHistoryService,
    // // 注意：这里如果引入了module内的全局守卫，会先于控制器内 @UseGuard 的执行
    // {
    //   provide: APP_GUARD,
    //   useClass: RoleGuard,
    // }
  ],
  // 在blockchainmodule 需要注入 Repository<DepositedHistory>
  // 这里导出供使用，否则blockchainService如果使用Repository会报错
  exports: [
    ...depositedHistoryProviders,
    DepositedHistoryService
  ]
})
export class DepositedHistoryModule {}
