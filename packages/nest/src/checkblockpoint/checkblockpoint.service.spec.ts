import { Test, TestingModule } from '@nestjs/testing';
import { CheckblockpointService } from './checkblockpoint.service';

describe('CheckblockpointService', () => {
  let service: CheckblockpointService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CheckblockpointService],
    }).compile();

    service = module.get<CheckblockpointService>(CheckblockpointService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
