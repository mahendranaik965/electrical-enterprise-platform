
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { OrganizationRegistrationDto } from './dto/organization-registration.dto';
import { LoginDto } from './dto/login.dto';

@Controller({
  path: 'auth',
  version: '1',
})
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  register(
    @Body() dto: OrganizationRegistrationDto,
  ) {
    return this.authService.registerOrganization(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(dto);

    const isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';

    const refreshTokenTtlDays =
      this.configService.getOrThrow<number>(
        'AUTH_REFRESH_TOKEN_TTL_DAYS',
      );

    const cookieName =
      this.configService.getOrThrow<string>(
        'AUTH_REFRESH_COOKIE_NAME',
      );

    // Keep the refresh token out of the JSON response.
    response.cookie(cookieName, result.refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/api/v1/auth',
      maxAge: refreshTokenTtlDays * 24 * 60 * 60 * 1000,
    });

    const { refreshToken, ...safeResult } = result;

    return safeResult;
  }
}
