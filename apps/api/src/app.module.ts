import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './common/health/health.module';
import { PrismaModule } from './database/prisma.module';
import { environmentValidationSchema } from './config/environment.validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['.env', '../../.env'],
      validationSchema: environmentValidationSchema,
    }),
    PrismaModule,
    HealthModule,
  ],
})
export class AppModule {}
