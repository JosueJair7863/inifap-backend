import { Test, TestingModule } from '@nestjs/testing';
import { CortoPlazoService } from './corto-plazo.service';

describe('CortoPlazoService', () => {
  let service: CortoPlazoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CortoPlazoService],
    }).compile();

    service = module.get<CortoPlazoService>(CortoPlazoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
