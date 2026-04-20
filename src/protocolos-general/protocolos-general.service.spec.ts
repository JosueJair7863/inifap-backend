import { Test, TestingModule } from '@nestjs/testing';
import { ProtocolosGeneralService } from './protocolos-general.service';

describe('ProtocolosGeneralService', () => {
  let service: ProtocolosGeneralService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProtocolosGeneralService],
    }).compile();

    service = module.get<ProtocolosGeneralService>(ProtocolosGeneralService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
