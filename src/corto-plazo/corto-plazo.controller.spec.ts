import { Test, TestingModule } from '@nestjs/testing';
import { CortoPlazoController } from './corto-plazo.controller';

describe('CortoPlazoController', () => {
  let controller: CortoPlazoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CortoPlazoController],
    }).compile();

    controller = module.get<CortoPlazoController>(CortoPlazoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
