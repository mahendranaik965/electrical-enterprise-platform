
import { createHash } from 'node:crypto';
import { hash, verify } from 'argon2';
import type { JwtService } from '@nestjs/jwt';
import type { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { AuthService } from './auth.service';
import { OrganizationRegistrationDto } from './dto/organization-registration.dto';
import { LoginDto } from './dto/login.dto';

// Mock the ESM-only NestJS ConfigService dependency for Jest.
jest.mock('@nestjs/config', () => ({
  ConfigService: class ConfigService { },
}));

jest.mock('@nestjs/jwt', () => ({
  JwtService: class JwtService { },
}));
// Mock Argon2 password hashing and verification.
jest.mock('argon2', () => ({
  hash: jest.fn(),
  verify: jest.fn(),
  argon2id: 2,
}));

describe('AuthService', () => {
  let service: AuthService;

  const txMock = {
    organization: {
      create: jest.fn(),
    },
    user: {
      create: jest.fn(),
    },
    membership: {
      create: jest.fn(),
    },
    role: {
      create: jest.fn(),
    },
    permission: {
      upsert: jest.fn(),
    },
    membershipRole: {
      create: jest.fn(),
    },
    rolePermission: {
      createMany: jest.fn(),
    },
  };

  const prismaMock = {
    $transaction: jest.fn(),
    user: {
      findUnique: jest.fn(),
    },
    authSession: {
      create: jest.fn(),
    },
  };

  const jwtServiceMock = {
    signAsync: jest.fn(),
  };

  const configServiceMock = {
    getOrThrow: jest.fn(),
  };

  const registrationDto: OrganizationRegistrationDto = {
    organizationName: 'Acme Electrical Services',
    firstName: 'John',
    lastName: 'Smith',
    email: 'JOHN@EXAMPLE.COM',
    password: 'Strong-Test-Passphrase-123!',
  };

  const loginDto: LoginDto = {
    email: 'JOHN@EXAMPLE.COM',
    password: 'Strong-Test-Passphrase-123!',
  };

  const createLoginUser = () => ({
    id: 'user-1',
    email: 'john@example.com',
    firstName: 'John',
    lastName: 'Smith',
    passwordHash: 'stored-argon2-hash',
    isActive: true,
    isPlatformAdmin: false,
    memberships: [
      {
        id: 'membership-1',
        status: 'ACTIVE',
        organization: {
          id: 'organization-1',
          name: 'Acme Electrical Services',
          slug: 'acme-electrical-services',
        },
        roleAssignments: [
          {
            role: {
              id: 'role-1',
              name: 'Owner',
              code: 'OWNER',
            },
          },
        ],
      },
    ],
  });

  beforeEach(() => {
    jest.clearAllMocks();

    (hash as jest.Mock).mockResolvedValue('test-argon2-hash');
    (verify as jest.Mock).mockResolvedValue(true);

    txMock.organization.create.mockResolvedValue({
      id: 'organization-1',
      name: 'Acme Electrical Services',
      slug: 'acme-electrical-services',
    });

    txMock.user.create.mockResolvedValue({
      id: 'user-1',
      email: 'john@example.com',
      firstName: 'John',
      lastName: 'Smith',
    });

    txMock.membership.create.mockResolvedValue({
      id: 'membership-1',
      status: 'ACTIVE',
    });

    txMock.role.create.mockResolvedValue({
      id: 'role-1',
      name: 'Owner',
      code: 'OWNER',
    });

    txMock.permission.upsert.mockImplementation(
      ({ where }: { where: { code: string } }) =>
        Promise.resolve({
          id: `permission-${where.code}`,
          code: where.code,
        }),
    );

    txMock.membershipRole.create.mockResolvedValue({});

    txMock.rolePermission.createMany.mockResolvedValue({
      count: 7,
    });

    prismaMock.$transaction.mockImplementation(
      async (
        callback: (tx: typeof txMock) => Promise<unknown>,
      ) => callback(txMock),
    );

    prismaMock.user.findUnique.mockResolvedValue(createLoginUser());

    prismaMock.authSession.create.mockResolvedValue({
      id: 'session-1',
    });

    jwtServiceMock.signAsync.mockResolvedValue('test-access-token');

    configServiceMock.getOrThrow.mockReturnValue(7);

    service = new AuthService(
      prismaMock as unknown as PrismaService,
      jwtServiceMock as unknown as JwtService,
      configServiceMock as unknown as ConfigService,
    );
  });

  // ==========================================
  // ORGANIZATION REGISTRATION TESTS
  // ==========================================

  it('should hash the password using Argon2id', async () => {
    await service.registerOrganization(registrationDto);

    expect(hash).toHaveBeenCalledWith(
      registrationDto.password,
      expect.objectContaining({
        type: 2,
      }),
    );
  });

  it('should create the organization and owner inside one transaction', async () => {
    await service.registerOrganization(registrationDto);

    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
    expect(txMock.organization.create).toHaveBeenCalledTimes(1);
    expect(txMock.user.create).toHaveBeenCalledTimes(1);
    expect(txMock.membership.create).toHaveBeenCalledTimes(1);
    expect(txMock.role.create).toHaveBeenCalledTimes(1);
    expect(txMock.permission.upsert).toHaveBeenCalledTimes(7);
    expect(txMock.membershipRole.create).toHaveBeenCalledTimes(1);
    expect(txMock.rolePermission.createMany).toHaveBeenCalledTimes(1);
  });

  it('should normalize the registration email address', async () => {
    await service.registerOrganization(registrationDto);

    expect(txMock.user.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        email: 'john@example.com',
      }),
    });
  });

  it('should not expose the password or password hash in registration response', async () => {
    const result = await service.registerOrganization(registrationDto);

    expect(JSON.stringify(result)).not.toContain(
      registrationDto.password,
    );

    expect(JSON.stringify(result)).not.toContain(
      'test-argon2-hash',
    );
  });

  it('should assign the Owner role to the initial membership', async () => {
    await service.registerOrganization(registrationDto);

    expect(txMock.membershipRole.create).toHaveBeenCalledWith({
      data: {
        organizationId: 'organization-1',
        membershipId: 'membership-1',
        roleId: 'role-1',
      },
    });
  });

  // ==========================================
  // LOGIN TESTS
  // ==========================================

  it('should normalize the login email and verify the password', async () => {
    await service.login(loginDto);

    expect(prismaMock.user.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          email: 'john@example.com',
        },
      }),
    );

    expect(verify).toHaveBeenCalledWith(
      'stored-argon2-hash',
      loginDto.password,
    );
  });

  it('should return an access token and eligible organization memberships', async () => {
    const result = await service.login(loginDto);

    expect(result.accessToken).toBe('test-access-token');
    expect(result.tokenType).toBe('Bearer');

    expect(result.user).toEqual({
      id: 'user-1',
      email: 'john@example.com',
      firstName: 'John',
      lastName: 'Smith',
      isPlatformAdmin: false,
    });

    expect(result.memberships).toHaveLength(1);

    expect(result.memberships[0].organization.slug).toBe(
      'acme-electrical-services',
    );

    expect(result.memberships[0].roles[0].code).toBe('OWNER');
  });

  it('should create a session containing only the SHA-256 refresh-token hash', async () => {
    const result = await service.login(loginDto);

    const sessionData =
      prismaMock.authSession.create.mock.calls[0][0].data;

    const expectedHash = createHash('sha256')
      .update(result.refreshToken)
      .digest('hex');

    expect(sessionData.tokenHash).toBe(expectedHash);
    expect(sessionData.tokenHash).not.toBe(result.refreshToken);
    expect(sessionData.tokenHash).toHaveLength(64);
    expect(sessionData.userId).toBe('user-1');
    expect(sessionData.expiresAt).toBeInstanceOf(Date);
  });

  it('should reject an incorrect password', async () => {
    (verify as jest.Mock).mockResolvedValue(false);

    await expect(service.login(loginDto)).rejects.toThrow(
      UnauthorizedException,
    );

    expect(prismaMock.authSession.create).not.toHaveBeenCalled();
  });

  it('should reject a user who does not exist', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    await expect(service.login(loginDto)).rejects.toThrow(
      UnauthorizedException,
    );

    expect(verify).not.toHaveBeenCalled();

    expect(prismaMock.authSession.create).not.toHaveBeenCalled();
  });

  it('should reject an inactive user', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      ...createLoginUser(),
      isActive: false,
    });

    await expect(service.login(loginDto)).rejects.toThrow(
      UnauthorizedException,
    );

    expect(prismaMock.authSession.create).not.toHaveBeenCalled();
  });

  it('should reject a non-admin user without an active organization membership', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      ...createLoginUser(),
      memberships: [],
    });

    await expect(service.login(loginDto)).rejects.toThrow(
      UnauthorizedException,
    );

    expect(prismaMock.authSession.create).not.toHaveBeenCalled();
  });

  it('should allow an active platform administrator without organization memberships', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      ...createLoginUser(),
      isPlatformAdmin: true,
      memberships: [],
    });

    const result = await service.login(loginDto);

    expect(result.user.isPlatformAdmin).toBe(true);
    expect(result.memberships).toEqual([]);
    expect(prismaMock.authSession.create).toHaveBeenCalledTimes(1);
  });
});
