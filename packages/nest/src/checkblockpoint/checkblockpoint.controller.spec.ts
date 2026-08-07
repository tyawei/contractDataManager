import { Test, TestingModule } from '@nestjs/testing';
import { CheckblockpointController } from './checkblockpoint.controller';
import { CheckblockpointService } from './checkblockpoint.service';

describe('CheckblockpointController', () => {
  let controller: CheckblockpointController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CheckblockpointController],
      providers: [CheckblockpointService],
    }).compile();

    controller = module.get<CheckblockpointController>(CheckblockpointController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
