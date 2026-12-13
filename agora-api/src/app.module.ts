import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ArticlesModule } from './modules/articles/articles.module';
import { CommentsModule } from './modules/comments/comments.module';
import { AvisModule } from './modules/avis/avis.module';
import { VotesModule } from './modules/votes/votes.module';
import { ReactionsModule } from './modules/reactions/reactions.module';
import { AnnoncesModule } from './modules/annonces/annonces.module';
import { ForumModule } from './modules/forum/forum.module';
import { TrendingModule } from './modules/trending/trending.module';
import { SearchModule } from './modules/search/search.module';
import { SignalementsModule } from './modules/signalements/signalements.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { CrawlerModule } from './modules/crawler/crawler.module';
import { MailModule } from './modules/mail/mail.module';
import { EngagementModule } from './modules/engagement/engagement.module';
import { FeedModule } from './modules/feed/feed.module';
import { HallOfFameModule } from './modules/hall-of-fame/hall-of-fame.module';
import { UploadModule } from './modules/upload/upload.module';
import { AdminModule } from './modules/admin/admin.module';
import { ReliabilityModule } from './modules/reliatibility/reliability.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { BadgesModule } from './modules/badges/badges.module';
import { CollectionsModule } from './modules/collections/collections.module';
import { MessagesModule } from './modules/messages/messages.module';
import { SocketGateway } from './socket/socket.gateway';
import { GeminiModule } from './modules/gemini/gemini.module';
import { NewsletterModule } from './modules/newsletter/newsletter.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env', 'agora-api/.env'],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        // 100/min/IP bloquait le rendu SSR lui-même : une page du front fait
        // plusieurs appels, et les 429 se traduisaient par des pages vides
        // « honnêtes » (audit du 2026-12-13). La protection anti-brute-force
        // reste locale aux routes sensibles (auth : 10/min, register : 5/min).
        limit: 600,
      },
    ]),
    ScheduleModule.forRoot(),
    AuthModule,
    UsersModule,
    ArticlesModule,
    CommentsModule,
    AvisModule,
    VotesModule,
    ReactionsModule,
    AnnoncesModule,
    ForumModule,
    TrendingModule,
    SearchModule,
    SignalementsModule,
    NotificationsModule,
    CrawlerModule,
    MailModule,
    EngagementModule,
    FeedModule,
    HallOfFameModule,
    UploadModule,
    AdminModule,
    ReliabilityModule,
    AnalyticsModule,
    BadgesModule,
    CollectionsModule,
    MessagesModule,
    GeminiModule,
    NewsletterModule,
  ],
  providers: [
    SocketGateway,
    // Limite réelle : le ThrottlerModule était configuré mais jamais appliqué
    // (audit du 2026-12-12) — /auth/login était brute-forceable.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
