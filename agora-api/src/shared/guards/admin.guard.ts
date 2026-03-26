import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY, Role } from '../decorators/roles.decorator';

/**
 * Guard pour vérifier que l'utilisateur est admin
 */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles: Role[] = ['admin'];

    const { user } = context.switchToHttp().getRequest();

    if (!user) {
      throw new ForbiddenException('Utilisateur non authentifié');
    }

    // Hierarchical role check
    const roleHierarchy: Record<Role, number> = {
      user: 0,
      moderator: 1,
      admin: 2,
    };

    const userRoleLevel = roleHierarchy[user.role as Role] ?? 0;

    const hasRole = requiredRoles.some((role) => {
      const requiredRoleLevel = roleHierarchy[role];
      return userRoleLevel >= requiredRoleLevel;
    });

    if (!hasRole) {
      throw new ForbiddenException('Accès refusé — droits insuffisants');
    }

    return true;
  }
}
