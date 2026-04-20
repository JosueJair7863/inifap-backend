import { Test, TestingModule } from '@nestjs/testing';
import { CrecimientoMinimoService } from './crecimiento-minimo.service';

describe('CrecimientoMinimoService', () => {
  let service: CrecimientoMinimoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CrecimientoMinimoService],
    }).compile();

    service = module.get<CrecimientoMinimoService>(CrecimientoMinimoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
