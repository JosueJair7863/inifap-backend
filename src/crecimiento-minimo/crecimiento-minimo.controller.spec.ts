import { Test, TestingModule } from '@nestjs/testing';
import { CrecimientoMinimoController } from './crecimiento-minimo.controller';

describe('CrecimientoMinimoController', () => {
  let controller: CrecimientoMinimoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CrecimientoMinimoController],
    }).compile();

    controller = module.get<CrecimientoMinimoController>(
      CrecimientoMinimoController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
