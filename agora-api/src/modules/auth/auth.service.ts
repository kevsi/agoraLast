import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  Inject,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { hashPassword, comparePassword } from '../../shared/utils/hash';
import { MailService } from '../mail/mail.service';
import { db } from '../../db';
import { invitations } from '../../db/schema';
import { eq, and, gt } from 'drizzle-orm';

// Type for Redis client
type RedisClient = {
  get(key: string): Promise<string | null>;
  setex(key: string, seconds: number, value: string): Promise<void>;
  del(key: string): Promise<void>;
};

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // 7 days in seconds

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private mailService: MailService,
    @Inject('REDIS_CLIENT') private redisClient: RedisClient,
  ) {}

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await hashPassword(registerDto.password);

    const user = await this.usersService.create({
      username: registerDto.username,
      email: registerDto.email,
      password: hashedPassword,
    });

    const { accessToken, refreshToken } = this.generateTokens(user);

    // Store refresh token in Redis
    await this.storeRefreshToken(user.id, refreshToken);

    // Envoie l'email de bienvenue en arrière-plan (ne bloque pas l'inscription)
    this.mailService
      .sendWelcome({
        username: user.username,
        email: user.email,
      })
      .catch((err) => this.logger.error('Welcome email failed', err.stack));

    // Exclure password/hash de la réponse
    const { password: _, ...safeUser } = user as any;
    return {
      user: safeUser,
      accessToken,
      refreshToken,
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);

    if (!user || !(await comparePassword(loginDto.password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { accessToken, refreshToken } = this.generateTokens(user);

    // Store refresh token in Redis
    await this.storeRefreshToken(user.id, refreshToken);

    // Exclure password/hash de la réponse
    const { password: _, ...safeUser } = user as any;
    return {
      user: safeUser,
      accessToken,
      refreshToken,
    };
  }

  /**
   * Refresh token endpoint: validates refresh token and issues new access token
   * with refresh token rotation
   */
  async refresh(refreshToken: string) {
    // Validate refresh token format
    const tokenData = await this.validateRefreshToken(refreshToken);
    if (!tokenData) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Get user
    const user = await this.usersService.findOne(tokenData.userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Generate new tokens (rotation)
    const newTokens = this.generateTokens(user);

    // Delete old refresh token and store new one
    await this.storeRefreshToken(user.id, newTokens.refreshToken);

    return {
      accessToken: newTokens.accessToken,
      refreshToken: newTokens.refreshToken,
    };
  }

  /**
   * Logout: removes refresh token from Redis
   */
  async logout(userId: number, refreshToken: string) {
    await this.deleteRefreshToken(userId, refreshToken);
    return { message: 'Logged out successfully' };
  }

  /**
   * Generate access and refresh tokens
   */
  private generateTokens(user: any) {
    const payload = { sub: user.id, username: user.username, role: user.role };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = randomUUID();
    return { accessToken, refreshToken };
  }

  /**
   * Store refresh token in Redis with 7-day TTL
   * Uses two keys for efficient lookup:
   * - refresh_token:{token} -> userId (for validation)
   * - refresh:{userId}:{token} -> "1" (for deletion)
   */
  private async storeRefreshToken(
    userId: number,
    refreshToken: string,
  ): Promise<void> {
    const tokenKey = `refresh_token:${refreshToken}`;
    const userKey = `refresh:${userId}:${refreshToken}`;

    await this.redisClient.setex(
      tokenKey,
      this.REFRESH_TOKEN_TTL,
      userId.toString(),
    );
    await this.redisClient.setex(userKey, this.REFRESH_TOKEN_TTL, '1');
  }

  /**
   * Validate refresh token by checking Redis
   */
  private async validateRefreshToken(
    refreshToken: string,
  ): Promise<{ userId: number } | null> {
    const tokenKey = `refresh_token:${refreshToken}`;
    const userIdStr = await this.redisClient.get(tokenKey);

    if (!userIdStr) {
      return null;
    }

    return { userId: parseInt(userIdStr, 10) };
  }

  /**
   * Delete refresh token from Redis
   */
  private async deleteRefreshToken(
    userId: number,
    refreshToken: string,
  ): Promise<void> {
    const tokenKey = `refresh_token:${refreshToken}`;
    const userKey = `refresh:${userId}:${refreshToken}`;

    await this.redisClient.del(tokenKey);
    await this.redisClient.del(userKey);
  }

  /**
   * Crée une invitation pour un nouvel utilisateur (admin seulement)
   */
  async createInvite(
    email: string,
    invitedByUserId: number,
  ): Promise<{ token: string }> {
    // Vérifie si une invitation existe déjà pour cet email
    const existingInvite = await db
      .select()
      .from(invitations)
      .where(eq(invitations.email, email))
      .limit(1);

    if (existingInvite.length > 0) {
      // Vérifie si l'invitation est encore valide
      if (new Date(existingInvite[0].expiresAt) > new Date()) {
        return { token: existingInvite[0].token };
      }
      // Supprime l'invitation expirée
      await db
        .delete(invitations)
        .where(eq(invitations.id, existingInvite[0].id));
    }

    // Génère un token unique
    const token = randomUUID();

    // Expiration dans 7 jours
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // Insère l'invitation
    await db.insert(invitations).values({
      email,
      token,
      invitedBy: invitedByUserId,
      expiresAt,
    });

    // Envoie l'email d'invitation
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const inviteUrl = `${frontendUrl}/register?invite=${token}`;

    // Récupère le nom de l'utilisateur qui invite
    let inviterName = 'Un administrateur';
    try {
      const inviter = await this.usersService.findOne(invitedByUserId);
      inviterName = inviter?.username || 'Un administrateur';
    } catch {
      // Keep default
    }

    await this.mailService.sendInvite({
      email,
      inviteUrl,
      invitedBy: inviterName,
    });

    return { token };
  }

  /**
   * Valide une invitation
   */
  async validateInvite(token: string): Promise<{ email: string } | null> {
    const invite = await db
      .select()
      .from(invitations)
      .where(
        and(
          eq(invitations.token, token),
          gt(invitations.expiresAt, new Date()),
        ),
      )
      .limit(1);

    if (invite.length === 0) {
      return null;
    }

    return { email: invite[0].email };
  }

  /**
   * Marque une invitation comme utilisée
   */
  async useInvite(token: string): Promise<void> {
    await db
      .update(invitations)
      .set({ usedAt: new Date() })
      .where(eq(invitations.token, token));
  }
}
