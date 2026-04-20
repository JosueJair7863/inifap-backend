import { Test, TestingModule } from '@nestjs/testing';
import { PlanogramaService } from './planograma.service';

describe('PlanogramaService', () => {
  let service: PlanogramaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PlanogramaService],
    }).compile();

    service = module.get<PlanogramaService>(PlanogramaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
