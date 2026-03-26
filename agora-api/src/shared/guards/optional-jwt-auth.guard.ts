import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Guard qui laisse passer les requêtes sans token
// mais décode le JWT si présent → req.user disponible
@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  // Ne rejette pas les requêtes sans token
  handleRequest(_err: any, user: any) {
    return user ?? null;
  }
}
