import { ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { HealthService } from './health.service';

describe('HealthService', () => {
  let service: HealthService;

  const prismaMock = {
    $queryRaw: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new HealthService(
      prismaMock as unknown as PrismaService,
    );
  });

  describe('getLiveness', () => {
    it('should report that the application is alive', () => {
      const result = service.getLiveness();

      expect(result.status).toBe('ok');
      expect(result.service).toBe('electrical-enterprise-api');
      expect(result.timestamp).toBeDefined();
    });
  });

  describe('getReadiness', () => {
    it('should report ready when PostgreSQL is available', async () => {
      prismaMock.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);

      const result = await service.getReadiness();

      expect(prismaMock.$queryRaw).toHaveBeenCalled();
      expect(result.status).toBe('ready');
      expect(result.checks.database).toBe('ok');
    });

    it('should report service unavailable when PostgreSQL fails', async () => {
      prismaMock.$queryRaw.mockRejectedValue(
        new Error('Database connection failed'),
      );

      await expect(service.getReadiness()).rejects.toBeInstanceOf(
        ServiceUnavailableException,
      );

      expect(prismaMock.$queryRaw).toHaveBeenCalled();
    });
  });
});
