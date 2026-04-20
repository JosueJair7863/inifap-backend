import { Test, TestingModule } from '@nestjs/testing';
import { CriopreservacionService } from './criopreservacion.service';

describe('CriopreservacionService', () => {
  let service: CriopreservacionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CriopreservacionService],
    }).compile();

    service = module.get<CriopreservacionService>(CriopreservacionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
