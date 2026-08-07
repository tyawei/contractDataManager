import { Test, TestingModule } from '@nestjs/testing';
import { DepositedHistoryService } from './deposited-history.service';

describe('DepositedHistoryService', () => {
  let service: DepositedHistoryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DepositedHistoryService],
    }).compile();

    service = module.get<DepositedHistoryService>(DepositedHistoryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
