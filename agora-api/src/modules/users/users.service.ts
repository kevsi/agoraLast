import { Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../../db';
import { users } from '../../db/schema';
import { eq, like, or, sql, SQL } from 'drizzle-orm';
import { UpdateUserDto } from './dto/update-user.dto';

interface CreateUserDto {
  username: string;
  email: string;
  password: string;
}

@Injectable()
export class UsersService {
  async create(createUserDto: CreateUserDto) {
    const created = await db
      .insert(users)
      .values({
        username: createUserDto.username,
        email: createUserDto.email,
        password: createUserDto.password,
      })
      .returning();
    
    return created[0];
  }

  async findAll(page = 1, limit = 10, search?: string) {
    const offset = (page - 1) * limit;
    
    // Build WHERE clause for search
    let whereClause: SQL | undefined = undefined;
    if (search && search.trim()) {
      const searchPattern = `%${search.trim()}%`;
      whereClause = or(
        like(users.username, searchPattern),
        like(users.email, searchPattern),
        like(users.displayName, searchPattern)
      );
    }

    // Query users
    const allUsers = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        displayName: users.displayName,
        avatar: users.avatar,
        score: users.score,
      })
      .from(users)
      .where(whereClause)
      .limit(limit)
      .offset(offset);

    // Count total
    const [{ total }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(users)
      .where(whereClause);
    
    return {
      data: allUsers,
      meta: {
        total: total || 0,
        page,
        limit,
        totalPages: Math.ceil((total || 0) / limit),
      },
    };
  }

  async findOne(id: number) {
    const user = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!user.length) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user[0];
  }

  async findByUsername(username: string) {
    const user = await db.select().from(users).where(eq(users.username, username)).limit(1);
    if (!user.length) {
      throw new NotFoundException(`User ${username} not found`);
    }
    return user[0];
  }

  async findByEmail(email: string) {
    const user = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user.length) {
      return null;
    }
    return user[0];
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const updated = await db
      .update(users)
      .set({ ...updateUserDto, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    
    if (!updated.length) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return updated[0];
  }

  async remove(id: number) {
    const deleted = await db.delete(users).where(eq(users.id, id)).returning();
    if (!deleted.length) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return deleted[0];
  }

  async updateReputation(userId: number, delta: number) {
    const user = await this.findOne(userId);
    const newScore = Math.max(0, (user.score || 0) + delta);
    return this.update(userId, { score: newScore } as any);
  }
}
