import { Test, TestingModule } from '@nestjs/testing';
import { PlanogramaController } from './planograma.controller';

describe('PlanogramaController', () => {
  let controller: PlanogramaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlanogramaController],
    }).compile();

    controller = module.get<PlanogramaController>(PlanogramaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
