
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { hash, verify, argon2id } from 'argon2';
import { PrismaService } from '../database/prisma.service';
import { OrganizationRegistrationDto } from './dto/organization-registration.dto';
import { LoginDto } from './dto/login.dto';

const OWNER_PERMISSIONS = [
  {
    code: 'organization.read',
    name: 'View organization',
    description: 'View organization information.',
  },
  {
    code: 'organization.update',
    name: 'Update organization',
    description: 'Update organization information.',
  },
  {
    code: 'members.read',
    name: 'View members',
    description: 'View organization members.',
  },
  {
    code: 'members.invite',
    name: 'Invite members',
    description: 'Invite new organization members.',
  },
  {
    code: 'members.update',
    name: 'Manage members',
    description: 'Manage organization memberships.',
  },
  {
    code: 'roles.read',
    name: 'View roles',
    description: 'View organization roles.',
  },
  {
    code: 'roles.manage',
    name: 'Manage roles',
    description: 'Create and manage organization roles.',
  },
] as const;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async registerOrganization(dto: OrganizationRegistrationDto) {
    const email = dto.email.trim().toLowerCase();

    const passwordHash = await hash(dto.password, {
      type: argon2id,
    });

    const slug = this.createSlug(
      dto.organizationSlug || dto.organizationName,
    );

    if (!slug) {
      throw new ConflictException(
        'A valid organization slug could not be generated.',
      );
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const organization = await tx.organization.create({
          data: {
            name: dto.organizationName,
            slug,
          },
        });

        const user = await tx.user.create({
          data: {
            email,
            passwordHash,
            firstName: dto.firstName,
            lastName: dto.lastName,
          },
        });

        const membership = await tx.membership.create({
          data: {
            organizationId: organization.id,
            userId: user.id,
            status: 'ACTIVE',
            joinedAt: new Date(),
          },
        });

        const ownerRole = await tx.role.create({
          data: {
            organizationId: organization.id,
            name: 'Owner',
            code: 'OWNER',
            description: 'Initial organization owner.',
            isSystem: true,
          },
        });

        const permissions = await Promise.all(
          OWNER_PERMISSIONS.map((permission) =>
            tx.permission.upsert({
              where: {
                code: permission.code,
              },
              update: {},
              create: permission,
            }),
          ),
        );

        await tx.membershipRole.create({
          data: {
            organizationId: organization.id,
            membershipId: membership.id,
            roleId: ownerRole.id,
          },
        });

        await tx.rolePermission.createMany({
          data: permissions.map((permission) => ({
            roleId: ownerRole.id,
            permissionId: permission.id,
          })),
        });

        return {
          message: 'Organization registered successfully.',
          organization: {
            id: organization.id,
            name: organization.name,
            slug: organization.slug,
          },
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
          },
          membership: {
            id: membership.id,
            status: membership.status,
          },
          role: {
            id: ownerRole.id,
            name: ownerRole.name,
            code: ownerRole.code,
          },
        };
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'An account with this email or an organization with this slug already exists.',
        );
      }

      throw error;
    }
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        passwordHash: true,
        isActive: true,
        isPlatformAdmin: true,
        memberships: {
          where: {
            status: 'ACTIVE',
            organization: {
              is: {
                status: 'ACTIVE',
              },
            },
          },
          select: {
            id: true,
            status: true,
            organization: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
            roleAssignments: {
              select: {
                role: {
                  select: {
                    id: true,
                    name: true,
                    code: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    // Use the same public error for invalid credentials and inactive accounts.
    if (
      !user ||
      !user.isActive ||
      !user.passwordHash
    ) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const passwordIsValid = await verify(
      user.passwordHash,
      dto.password,
    );

    if (!passwordIsValid) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    // Platform administrators may access the platform without
    // belonging to a customer organization.
    if (
      !user.isPlatformAdmin &&
      user.memberships.length === 0
    ) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    // Generate an opaque refresh token.
    // Only its SHA-256 hash will be stored in PostgreSQL.
    const refreshToken = randomBytes(48).toString('hex');

    const tokenHash = createHash('sha256')
      .update(refreshToken)
      .digest('hex');

    const sessionId = randomUUID();

    const refreshTokenTtlDays = this.configService.getOrThrow<number>(
      'AUTH_REFRESH_TOKEN_TTL_DAYS',
    );

    const expiresAt = new Date(
      Date.now() +
        refreshTokenTtlDays * 24 * 60 * 60 * 1000,
    );

    // Create the access token before inserting the session.
    // Its session ID is generated above and stored in the JWT.
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      sid: sessionId,
    });

    await this.prisma.authSession.create({
      data: {
        id: sessionId,
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    return {
      message: 'Login successful.',
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isPlatformAdmin: user.isPlatformAdmin,
      },
      memberships: user.memberships.map((membership) => ({
        id: membership.id,
        status: membership.status,
        organization: membership.organization,
        roles: membership.roleAssignments.map(
          (assignment) => assignment.role,
        ),
      })),
    };
  }

  private createSlug(value: string): string {
    return value
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 100)
      .replace(/-+$/g, '');
  }
}
