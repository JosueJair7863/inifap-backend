import { Test, TestingModule } from '@nestjs/testing';
import { ProtocolosGeneralController } from './protocolos-general.controller';

describe('ProtocolosGeneralController', () => {
  let controller: ProtocolosGeneralController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProtocolosGeneralController],
    }).compile();

    controller = module.get<ProtocolosGeneralController>(ProtocolosGeneralController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
