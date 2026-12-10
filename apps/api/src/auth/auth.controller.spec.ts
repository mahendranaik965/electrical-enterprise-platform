import { AuthController } from './auth.controller';
import type { AuthService } from './auth.service';
import type { ConfigService } from '@nestjs/config';
import type { Response } from 'express';

jest.mock('@nestjs/config', () => ({
  ConfigService: class ConfigService {},
}));

jest.mock('./auth.service', () => ({
  AuthService: class AuthService {},
}));

describe('AuthController', () => {
  let controller: AuthController;

  const authService = {
    registerOrganization: jest.fn(),
    login: jest.fn(),
  };

  const configService = {
    get: jest.fn(),
    getOrThrow: jest.fn(),
  };

  const response = {
    cookie: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    controller = new AuthController(
      authService as unknown as AuthService,
      configService as unknown as ConfigService,
    );
  });

  describe('register', () => {
    it('should delegate registration to AuthService', async () => {
      const dto = { email: 'admin@example.com' };
      const expected = { message: 'Organization registered' };

      authService.registerOrganization.mockResolvedValue(expected);

      const result = await controller.register(dto as never);

      expect(authService.registerOrganization).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expected);
    });
  });

  describe('login', () => {
    const loginResult = {
      message: 'Login successful',
      accessToken: 'test-access-token',
      refreshToken: 'test-refresh-token',
      tokenType: 'Bearer',
      user: {
        id: 'user-1',
        email: 'admin@example.com',
      },
      memberships: [],
    };

    beforeEach(() => {
      authService.login.mockResolvedValue(loginResult);
      configService.get.mockReturnValue('development');

      configService.getOrThrow.mockImplementation((key: string) => {
        if (key === 'AUTH_REFRESH_TOKEN_TTL_DAYS') return 7;
        if (key === 'AUTH_REFRESH_COOKIE_NAME') return 'ee_refresh';
        throw new Error(`Unexpected configuration key: ${key}`);
      });
    });

    it('should set an HttpOnly refresh cookie and exclude its token from the response', async () => {
      const result = await controller.login(
        { email: 'admin@example.com', password: 'Password123!' } as never,
        response as unknown as Response,
      );

      expect(authService.login).toHaveBeenCalled();

      expect(response.cookie).toHaveBeenCalledWith(
        'ee_refresh',
        'test-refresh-token',
        expect.objectContaining({
          httpOnly: true,
          secure: false,
          sameSite: 'lax',
          path: '/api/v1/auth',
          maxAge: 7 * 24 * 60 * 60 * 1000,
        }),
      );

      expect(result).not.toHaveProperty('refreshToken');
      expect(result).toEqual({
        message: 'Login successful',
        accessToken: 'test-access-token',
        tokenType: 'Bearer',
        user: loginResult.user,
        memberships: [],
      });
    });

    it('should use secure cookies in production', async () => {
      configService.get.mockReturnValue('production');

      await controller.login(
        { email: 'admin@example.com', password: 'Password123!' } as never,
        response as unknown as Response,
      );

      expect(response.cookie).toHaveBeenCalledWith(
        'ee_refresh',
        'test-refresh-token',
        expect.objectContaining({
          httpOnly: true,
          secure: true,
          sameSite: 'lax',
        }),
      );
    });
  });
});
