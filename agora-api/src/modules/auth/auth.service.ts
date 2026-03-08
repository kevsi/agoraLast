import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { v4 as uuidv4 } from 'uuid';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { hashPassword, comparePassword } from '../../shared/utils/hash';
import { MailService } from '../mail/mail.service';
import { db } from '../../db';
import { invitations } from '../../db/schema';
import { eq, and, gt } from 'drizzle-orm';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private mailService: MailService,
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

    const token = this.generateToken(user);

    // Envoie l'email de bienvenue en arrière-plan (ne bloque pas l'inscription)
    this.mailService.sendWelcome({
      username: user.username,
      email: user.email,
    });

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
      accessToken: token,
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);
    
    if (!user || !(await comparePassword(loginDto.password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      accessToken: token,
    };
  }

  private generateToken(user: any) {
    const payload = { sub: user.id, username: user.username, role: user.role };
    return this.jwtService.sign(payload);
  }

  /**
   * Crée une invitation pour un nouvel utilisateur (admin seulement)
   */
  async createInvite(email: string, invitedByUserId: number): Promise<{ token: string }> {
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
      await db.delete(invitations).where(eq(invitations.id, existingInvite[0].id));
    }

    // Génère un token unique
    const token = uuidv4();
    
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
      .where(and(
        eq(invitations.token, token),
        gt(invitations.expiresAt, new Date())
      ))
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
