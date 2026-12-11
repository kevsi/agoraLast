import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from '../users/users.module';
import { MailModule } from '../mail/mail.module';
import { JwtStrategy } from '../../shared/guards/jwt.strategy';
import { createRedisClient } from '../../config/redis.config';

@Module({
  imports: [
    UsersModule,
    MailModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    // Le secret doit être lu à l'instantiation (DI), pas à l'import du module :
    // JwtModule.register() statique s'évaluait AVANT que ConfigModule.forRoot
    // n'ait chargé le .env, donc signait avec le fallback alors que la
    // JwtStrategy validait avec le secret du .env -> 401 sur tout endpoint
    // protégé. registerAsync garantit que les deux côtés lisent la même valeur.
    JwtModule.registerAsync({
      useFactory: () => ({
        secret:
          process.env.JWT_SECRET ||
          'your-super-secret-jwt-key-change-in-production',
        signOptions: { expiresIn: '15m' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    {
      provide: 'REDIS_CLIENT',
      useFactory: () => createRedisClient(),
    },
  ],
  exports: [AuthService, JwtStrategy, 'REDIS_CLIENT'],
})
export class AuthModule {}
