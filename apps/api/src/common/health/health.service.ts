import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  getLiveness() {
    return {
      status: 'ok',
      service: 'electrical-enterprise-api',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
    };
  }

  async getReadiness() {
    const checks: Record<string, string> = {
      application: 'ok',
      database: 'unknown',
    };

    try {
      await this.prisma.$queryRaw`SELECT 1`;
      checks.database = 'ok';
    } catch {
      checks.database = 'error';

      throw new ServiceUnavailableException({
        status: 'not_ready',
        service: 'electrical-enterprise-api',
        timestamp: new Date().toISOString(),
        checks,
      });
    }

    return {
      status: 'ready',
      service: 'electrical-enterprise-api',
      timestamp: new Date().toISOString(),
      checks,
    };
  }
}
