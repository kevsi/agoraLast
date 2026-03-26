import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { db } from '../../db';
import {
  users,
  articles,
  annonces,
  signalements,
  comments,
  debates,
  adminLogs,
} from '../../db/schema';
import { eq, desc, sql, and, gte, like, or, inArray } from 'drizzle-orm';
import { Role } from '../../shared/decorators/roles.decorator';

@Injectable()
export class AdminService {
  // ============ DASHBOARD STATS ============
  async getStats() {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Users stats
    const [totalUsers, newToday, newThisWeek, bannedCount] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(users),
      db
        .select({ count: sql<number>`count(*)` })
        .from(users)
        .where(gte(users.createdAt, startOfToday)),
      db
        .select({ count: sql<number>`count(*)` })
        .from(users)
        .where(gte(users.createdAt, startOfWeek)),
      db
        .select({ count: sql<number>`count(*)` })
        .from(users)
        .where(eq(users.isActive, false)),
    ]);

    // Articles stats
    const [totalArticles, publishedArticles] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(articles),
      db
        .select({ count: sql<number>`count(*)` })
        .from(articles)
        .where(eq(articles.status, sql`'published'`)),
    ]);

    // Annonces stats
    const [totalAnnonces, activeAnnonces] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(annonces),
      db
        .select({ count: sql<number>`count(*)` })
        .from(annonces)
        .where(eq(annonces.isActive, true)),
    ]);

    // Debates stats
    const [totalDebates, activeDebates] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(debates),
      db
        .select({ count: sql<number>`count(*)` })
        .from(debates)
        .where(eq(debates.status, sql`'open'`)),
    ]);

    // Signalements stats
    const [totalSignalements, pendingSignalements, resolvedSignalements] =
      await Promise.all([
        db.select({ count: sql<number>`count(*)` }).from(signalements),
        db
          .select({ count: sql<number>`count(*)` })
          .from(signalements)
          .where(eq(signalements.status, sql`'pending'`)),
        db
          .select({ count: sql<number>`count(*)` })
          .from(signalements)
          .where(eq(signalements.status, sql`'resolved'`)),
      ]);

    // Comments stats
    const [totalComments, todayComments] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(comments),
      db
        .select({ count: sql<number>`count(*)` })
        .from(comments)
        .where(gte(comments.createdAt, startOfToday)),
    ]);

    // Articles stats - by zone
    const articlesByZone = await db
      .select({
        zone: articles.zone,
        count: sql<number>`count(*)`,
      })
      .from(articles)
      .where(eq(articles.status, sql`'published'`))
      .groupBy(articles.zone);

    const byZoneMap: Record<string, number> = {};
    articlesByZone.forEach((row) => {
      if (row.zone) {
        byZoneMap[row.zone] = row.count || 0;
      }
    });

    return {
      users: {
        total: totalUsers[0]?.count || 0,
        newToday: newToday[0]?.count || 0,
        newThisWeek: newThisWeek[0]?.count || 0,
        banned: bannedCount[0]?.count || 0,
      },
      articles: {
        total: totalArticles[0]?.count || 0,
        published: publishedArticles[0]?.count || 0,
        pending: 0,
        reported: 0,
        byZone: byZoneMap,
      },
      annonces: {
        total: totalAnnonces[0]?.count || 0,
        active: activeAnnonces[0]?.count || 0,
        reported: 0,
      },
      debates: {
        total: totalDebates[0]?.count || 0,
        active: activeDebates[0]?.count || 0,
      },
      signalements: {
        total: totalSignalements[0]?.count || 0,
        pending: pendingSignalements[0]?.count || 0,
        resolved: resolvedSignalements[0]?.count || 0,
      },
      messages: {
        total: totalComments[0]?.count || 0,
        today: todayComments[0]?.count || 0,
      },
      revenue: {
        adsViews: 0,
      },
    };
  }

  // ============ USER MANAGEMENT ============
  async getUsers(page = 1, search?: string, role?: string, status?: string) {
    const limit = 20;
    const offset = (page - 1) * limit;

    let whereClause: any = undefined;
    const conditions: any[] = [];

    if (search) {
      conditions.push(
        or(
          like(users.username, `%${search}%`),
          like(users.email, `%${search}%`),
        ),
      );
    }
    if (role) {
      conditions.push(eq(users.role, role as Role));
    }
    if (status === 'banned') {
      conditions.push(eq(users.isActive, false));
    } else if (status === 'active') {
      conditions.push(eq(users.isActive, true));
    }

    if (conditions.length > 0) {
      whereClause = and(...conditions);
    }

    const [usersList, totalResult] = await Promise.all([
      db
        .select({
          id: users.id,
          username: users.username,
          email: users.email,
          role: users.role,
          reputation: users.reputation,
          score: users.score,
          isActive: users.isActive,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(whereClause)
        .orderBy(desc(users.createdAt))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)` })
        .from(users)
        .where(whereClause),
    ]);

    const total = totalResult[0]?.count || 0;

    return {
      data: usersList,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getUserById(id: number) {
    const user = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        role: users.role,
        reputation: users.reputation,
        score: users.score,
        isActive: users.isActive,
        isVerified: users.isVerified,
        createdAt: users.createdAt,
        lastLoginAt: users.lastLoginAt,
      })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!user[0]) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    return user[0];
  }

  async updateUserRole(userId: number, role: Role, adminId: number) {
    const targetUser = await this.getUserById(userId);

    if (targetUser.id === adminId) {
      throw new ForbiddenException(
        'Vous ne pouvez pas modifier votre propre rôle',
      );
    }

    await db.update(users).set({ role }).where(eq(users.id, userId));
    await this.logAdminAction(adminId, 'update_role', 'user', userId, {
      newRole: role,
    });

    return { message: 'Rôle mis à jour' };
  }

  async banUser(
    userId: number,
    reason: string,
    _duration: number | undefined,
    adminId: number,
  ) {
    const targetUser = await this.getUserById(userId);

    if (targetUser.id === adminId) {
      throw new ForbiddenException('Vous ne pouvez pas vous bannir vous-même');
    }

    await db.update(users).set({ isActive: false }).where(eq(users.id, userId));
    await this.logAdminAction(adminId, 'ban_user', 'user', userId, { reason });

    return { message: 'Utilisateur banni' };
  }

  async unbanUser(userId: number, adminId: number) {
    await db.update(users).set({ isActive: true }).where(eq(users.id, userId));
    await this.logAdminAction(adminId, 'unban_user', 'user', userId, {});

    return { message: 'Utilisateur débanni' };
  }

  async deleteUser(userId: number, adminId: number, adminRole: Role) {
    if (adminRole !== 'admin') {
      throw new ForbiddenException(
        "Seul l'admin peut supprimer un utilisateur",
      );
    }

    const targetUser = await this.getUserById(userId);

    if (targetUser.id === adminId) {
      throw new ForbiddenException('Vous ne pouvez pas vous supprimer');
    }

    await db.delete(users).where(eq(users.id, userId));
    await this.logAdminAction(adminId, 'delete_user', 'user', userId, {});

    return { message: 'Utilisateur supprimé' };
  }

  // ============ ARTICLES MANAGEMENT ============
  async getArticles(page = 1, zone?: string, status?: string) {
    const limit = 20;
    const offset = (page - 1) * limit;

    let whereClause: any = undefined;
    const conditions: any[] = [];

    if (zone) {
      conditions.push(eq(articles.zone, sql`${zone}::article_zone`));
    }
    if (status) {
      conditions.push(eq(articles.status, sql`${status}::article_status`));
    }

    if (conditions.length > 0) {
      whereClause = and(...conditions);
    }

    const [articlesList, totalResult] = await Promise.all([
      db
        .select({
          id: articles.id,
          title: articles.title,
          zone: articles.zone,
          authorId: articles.authorId,
          status: articles.status,
          reliabilityVotes: articles.reliabilityVotes,
          viewCount: articles.viewCount,
          createdAt: articles.createdAt,
        })
        .from(articles)
        .where(whereClause)
        .orderBy(desc(articles.createdAt))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)` })
        .from(articles)
        .where(whereClause),
    ]);

    const total = totalResult[0]?.count || 0;

    return {
      data: articlesList,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateArticleStatus(
    articleId: number,
    newStatus: 'published' | 'hidden' | 'deleted',
    adminId: number,
  ) {
    if (newStatus === 'deleted') {
      await db.delete(articles).where(eq(articles.id, articleId));
      await this.logAdminAction(
        adminId,
        'delete_article',
        'article',
        articleId,
        { status: newStatus },
      );
    } else {
      const statusValue = newStatus === 'hidden' ? 'archived' : 'published';
      await db
        .update(articles)
        .set({ status: sql`${statusValue}::article_status` })
        .where(eq(articles.id, articleId));
      await this.logAdminAction(
        adminId,
        'update_article_status',
        'article',
        articleId,
        { status: newStatus },
      );
    }

    return { message: 'Statut mis à jour' };
  }

  // ============ ANNONCES MANAGEMENT ============
  async getAnnonces(page = 1, statusFilter?: string) {
    const limit = 20;
    const offset = (page - 1) * limit;

    let whereClause: any = undefined;
    const conditions: any[] = [];

    if (statusFilter === 'active') {
      conditions.push(eq(annonces.isActive, true));
    } else if (statusFilter === 'inactive') {
      conditions.push(eq(annonces.isActive, false));
    }

    if (conditions.length > 0) {
      whereClause = and(...conditions);
    }

    const [annoncesList, totalResult] = await Promise.all([
      db
        .select({
          id: annonces.id,
          title: annonces.title,
          authorId: annonces.authorId,
          isActive: annonces.isActive,
          status: annonces.status,
          category: annonces.category,
          createdAt: annonces.createdAt,
        })
        .from(annonces)
        .where(whereClause)
        .orderBy(desc(annonces.createdAt))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)` })
        .from(annonces)
        .where(whereClause),
    ]);

    const total = totalResult[0]?.count || 0;

    return {
      data: annoncesList,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateAnnonceStatus(
    annonceId: number,
    isActive: boolean,
    adminId: number,
  ) {
    await db
      .update(annonces)
      .set({ isActive })
      .where(eq(annonces.id, annonceId));
    await this.logAdminAction(
      adminId,
      'update_annonce_status',
      'annonce',
      annonceId,
      { isActive },
    );

    return { message: 'Statut mis à jour' };
  }

  async deleteAnnonce(annonceId: number, adminId: number) {
    await db.delete(annonces).where(eq(annonces.id, annonceId));
    await this.logAdminAction(
      adminId,
      'delete_annonce',
      'annonce',
      annonceId,
      {},
    );

    return { message: 'Annonce supprimée' };
  }

  // ============ DEBATES MANAGEMENT ============
  async getDebates(page = 1) {
    const limit = 20;
    const offset = (page - 1) * limit;

    const [debatesList, totalResult] = await Promise.all([
      db
        .select({
          id: debates.id,
          title: debates.title,
          authorId: debates.authorId,
          status: debates.status,
          viewCount: debates.viewCount,
          createdAt: debates.createdAt,
        })
        .from(debates)
        .orderBy(desc(debates.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ count: sql<number>`count(*)` }).from(debates),
    ]);

    const total = totalResult[0]?.count || 0;

    return {
      data: debatesList,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async deleteDebate(debateId: number, adminId: number) {
    await db.delete(debates).where(eq(debates.id, debateId));
    await this.logAdminAction(adminId, 'delete_debate', 'debat', debateId, {});

    return { message: 'Débat supprimé' };
  }

  // ============ SIGNALEMENTS MANAGEMENT ============
  async getSignalements(page = 1, status?: string, type?: string) {
    const limit = 20;
    const offset = (page - 1) * limit;

    let whereClause: any = undefined;
    const conditions: any[] = [];

    if (status) {
      conditions.push(
        eq(signalements.status, sql`${status}::signalement_status`),
      );
    }
    if (type) {
      conditions.push(eq(signalements.type, sql`${type}::signalement_type`));
    }

    if (conditions.length > 0) {
      whereClause = and(...conditions);
    }

    const [signalementsList, totalResult] = await Promise.all([
      db
        .select({
          id: signalements.id,
          type: signalements.type,
          targetId: signalements.targetId,
          reason: signalements.reason,
          reporterId: signalements.reporterId,
          status: signalements.status,
          createdAt: signalements.createdAt,
        })
        .from(signalements)
        .where(whereClause)
        .orderBy(desc(signalements.createdAt))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)` })
        .from(signalements)
        .where(whereClause),
    ]);

    const total = totalResult[0]?.count || 0;

    return {
      data: signalementsList,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async resolveSignalement(
    signalementId: number,
    action: 'ignore' | 'warn' | 'remove',
    adminId: number,
  ) {
    await db
      .update(signalements)
      .set({
        status: sql`'resolved'::signalement_status`,
        reviewedBy: adminId,
        reviewedAt: new Date(),
      })
      .where(eq(signalements.id, signalementId));

    await this.logAdminAction(
      adminId,
      'resolve_signalement',
      'signalement',
      signalementId,
      { action },
    );

    return { message: 'Signalement traité' };
  }

  // ============ ADMINS MANAGEMENT (Admin only) ============
  async getAdmins() {
    const admins = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(inArray(users.role, ['moderator', 'admin'] as const))
      .orderBy(desc(users.createdAt));

    return admins;
  }

  async promoteUser(
    userId: number,
    role: 'moderator' | 'admin',
    adminId: number,
  ) {
    const adminUser = await this.getUserById(adminId);
    if (adminUser.role !== 'admin') {
      throw new ForbiddenException(
        "Seul l'admin peut promouvoir un utilisateur",
      );
    }

    const targetUser = await this.getUserById(userId);
    if (targetUser.role !== 'user') {
      throw new BadRequestException('Seul un utilisateur peut être promu');
    }

    await db.update(users).set({ role }).where(eq(users.id, userId));
    await this.logAdminAction(adminId, 'promote_user', 'user', userId, {
      newRole: role,
    });

    return { message: `Utilisateur promu en ${role}` };
  }

  async demoteUser(userId: number, adminId: number) {
    const adminUser = await this.getUserById(adminId);
    if (adminUser.role !== 'admin') {
      throw new ForbiddenException(
        "Seul l'admin peut rétrograder un utilisateur",
      );
    }

    const targetUser = await this.getUserById(userId);
    if (targetUser.id === adminId) {
      throw new ForbiddenException(
        'Vous ne pouvez pas vous rétrograder vous-même',
      );
    }

    await db.update(users).set({ role: 'user' }).where(eq(users.id, userId));
    await this.logAdminAction(adminId, 'demote_user', 'user', userId, {});

    return { message: 'Utilisateur rétrogradé' };
  }

  // ============ LOGS ============
  async getLogs(page = 1, adminId?: number, action?: string) {
    const limit = 50;
    const offset = (page - 1) * limit;

    let whereClause: any = undefined;
    const conditions: any[] = [];

    if (adminId) {
      conditions.push(eq(adminLogs.adminId, adminId));
    }
    if (action) {
      conditions.push(eq(adminLogs.action, action));
    }

    if (conditions.length > 0) {
      whereClause = and(...conditions);
    }

    const [logs, totalResult] = await Promise.all([
      db
        .select({
          id: adminLogs.id,
          adminId: adminLogs.adminId,
          action: adminLogs.action,
          targetType: adminLogs.targetType,
          targetId: adminLogs.targetId,
          details: adminLogs.details,
          createdAt: adminLogs.createdAt,
        })
        .from(adminLogs)
        .where(whereClause)
        .orderBy(desc(adminLogs.createdAt))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)` })
        .from(adminLogs)
        .where(whereClause),
    ]);

    const total = totalResult[0]?.count || 0;

    return {
      data: logs,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ============ HELPER ============
  private async logAdminAction(
    adminId: number,
    action: string,
    targetType: string,
    targetId: number,
    details: Record<string, unknown>,
  ) {
    await db.insert(adminLogs).values({
      adminId,
      action,
      targetType,
      targetId,
      details: JSON.stringify(details),
    });
  }
}
