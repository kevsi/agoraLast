import { Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../../db';
import { signalements } from '../../db/schema';
import { eq, desc } from 'drizzle-orm';
import { CreateSignalementDto } from './dto/create-signalement.dto';

@Injectable()
export class SignalementsService {
  async findAll(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const all = await db
      .select()
      .from(signalements)
      .orderBy(desc(signalements.createdAt))
      .limit(limit)
      .offset(offset);
    return {
      data: all,
      meta: {
        total: all.length,
        page,
        limit,
        totalPages: Math.ceil(all.length / limit),
      },
    };
  }

  async findOne(id: number) {
    const signalement = await db
      .select()
      .from(signalements)
      .where(eq(signalements.id, id))
      .limit(1);
    if (!signalement.length)
      throw new NotFoundException(`Signalement with ID ${id} not found`);
    return signalement[0];
  }

  async create(createSignalementDto: CreateSignalementDto, reporterId: number) {
    const created = await db
      .insert(signalements)
      .values({ ...createSignalementDto, reporterId })
      .returning();
    return created[0];
  }

  async updateStatus(id: number, status: string) {
    const updated = await db
      .update(signalements)
      .set({ status: status as any, reviewedAt: new Date() })
      .where(eq(signalements.id, id))
      .returning();
    if (!updated.length)
      throw new NotFoundException(`Signalement with ID ${id} not found`);
    return updated[0];
  }
}
