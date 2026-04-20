import { Test, TestingModule } from '@nestjs/testing';
import { CriopreservacionController } from './criopreservacion.controller';

describe('CriopreservacionController', () => {
  let controller: CriopreservacionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CriopreservacionController],
    }).compile();

    controller = module.get<CriopreservacionController>(
      CriopreservacionController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
