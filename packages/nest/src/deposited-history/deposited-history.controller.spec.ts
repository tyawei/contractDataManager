import { Test, TestingModule } from '@nestjs/testing';
import { DepositedHistoryController } from './deposited-history.controller';
import { DepositedHistoryService } from './deposited-history.service';

describe('DepositedHistoryController', () => {
  let controller: DepositedHistoryController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DepositedHistoryController],
      providers: [DepositedHistoryService],
    }).compile();

    controller = module.get<DepositedHistoryController>(DepositedHistoryController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
