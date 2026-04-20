import { Test, TestingModule } from '@nestjs/testing';
import { DatosPasaporteController } from './datos-pasaporte.controller';

describe('DatosPasaporteController', () => {
  let controller: DatosPasaporteController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DatosPasaporteController],
    }).compile();

    controller = module.get<DatosPasaporteController>(DatosPasaporteController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
