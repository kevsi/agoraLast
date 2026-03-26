import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { db, schema } from '../../db';
import { eq, and, desc, sql, count, ne } from 'drizzle-orm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

const { users } = schema;

@Injectable()
export class UsersService {
  async findAll(page = 1, limit = 10, role?: string) {
    limit = Math.min(limit, 50);
    const offset = (page - 1) * limit;
    const whereClause = role ? eq(users.role, role as any) : undefined;

    const allUsers = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        avatar: users.avatar,
        role: users.role,
        reputation: users.reputation,
        isActive: users.isActive,
        location: users.location,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(whereClause)
      .orderBy(desc(users.reputation))
      .limit(limit)
      .offset(offset);

    const [{ total }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(users)
      .where(whereClause);

    return {
      data: allUsers,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const user = await db.select().from(users).where(eq(users.id, id)).limit(1);

    if (!user.length) {
      return null;
    }

    return user[0];
  }

  async findByUsername(username: string) {
    const user = await db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    if (!user.length) {
      return null;
    }

    return user[0];
  }

  async findByEmail(email: string) {
    const user = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user.length) {
      return null;
    }

    return user[0];
  }

  async create(createUserDto: CreateUserDto) {
    // Check if username or email already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.username, createUserDto.username),
          eq(users.email, createUserDto.email),
        ),
      )
      .limit(1);

    if (existingUser.length) {
      throw new BadRequestException('Username or email already exists');
    }

    const [newUser] = await db
      .insert(users)
      .values({
        username: createUserDto.username,
        email: createUserDto.email,
        password: createUserDto.password, // Should be hashed in auth service
        role: (createUserDto.role || 'user') as 'user' | 'moderator' | 'admin',
        reputation: 0,
        isActive: true,
        location: createUserDto.location,
      })
      .returning();

    // Remove password from response
    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const existing = await this.findOne(id);

    // Check if username or email already exists (excluding current user)
    if (updateUserDto.username || updateUserDto.email) {
      // Check username conflict: any user with same username but DIFFERENT id
      if (updateUserDto.username) {
        const existingUsername = await db
          .select()
          .from(users)
          .where(
            and(eq(users.username, updateUserDto.username), ne(users.id, id)),
          )
          .limit(1);

        if (existingUsername.length) {
          throw new BadRequestException('Username already exists');
        }
      }

      // Check email conflict: any user with same email but DIFFERENT id
      if (updateUserDto.email) {
        const existingEmail = await db
          .select()
          .from(users)
          .where(and(eq(users.email, updateUserDto.email), ne(users.id, id)))
          .limit(1);

        if (existingEmail.length) {
          throw new BadRequestException('Email already exists');
        }
      }
    }

    const [updatedUser] = await db
      .update(users)
      .set({
        ...updateUserDto,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();

    // Remove password from response
    const { password, ...userWithoutPassword } = updatedUser;
    return userWithoutPassword;
  }

  async remove(id: number) {
    const existing = await this.findOne(id);

    await db.delete(users).where(eq(users.id, id));

    return { message: 'User deleted successfully' };
  }

  async updateReputation(userId: number, delta: number) {
    const [updatedUser] = await db
      .update(users)
      .set({
        reputation: sql`${users.reputation} + ${delta}`,
      })
      .where(eq(users.id, userId))
      .returning();

    if (!updatedUser) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    return updatedUser;
  }

  async incrementReputation(userId: number) {
    return this.updateReputation(userId, 1);
  }

  async decrementReputation(userId: number) {
    return this.updateReputation(userId, -1);
  }
}
