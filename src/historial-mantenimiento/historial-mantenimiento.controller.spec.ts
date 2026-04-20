import { Test, TestingModule } from '@nestjs/testing';
import { HistorialMantenimientoController } from './historial-mantenimiento.controller';

describe('HistorialMantenimientoController', () => {
  let controller: HistorialMantenimientoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HistorialMantenimientoController],
    }).compile();

    controller = module.get<HistorialMantenimientoController>(
      HistorialMantenimientoController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
