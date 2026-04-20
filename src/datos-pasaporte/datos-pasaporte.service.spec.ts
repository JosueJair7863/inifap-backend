import { Test, TestingModule } from '@nestjs/testing';
import { DatosPasaporteService } from './datos-pasaporte.service';

describe('DatosPasaporteService', () => {
  let service: DatosPasaporteService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DatosPasaporteService],
    }).compile();

    service = module.get<DatosPasaporteService>(DatosPasaporteService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
