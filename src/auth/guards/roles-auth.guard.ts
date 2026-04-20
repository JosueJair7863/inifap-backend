import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { META_ROLES } from '../decorators/rol-protected.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    // 1) Extraemos los roles requeridos del endpoint
    const requiredRoles = this.reflector.get<string[]>(
      META_ROLES,
      ctx.getHandler(),
    );
    if (!requiredRoles || requiredRoles.length === 0) {
      // Si no hay roles requeridos, dejamos pasar
      return true;
    }

    // 2) Obtenemos el user inyectado por JwtStrategy en request.user
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as { userId: number; roles: string[] };

    if (!user || !Array.isArray(user.roles)) {
      throw new ForbiddenException('No estás autenticado correctamente');
    }

    // 3) Si al menos uno de los requiredRoles está en user.roles --> OK
    const hasRole = requiredRoles.some((r) => user.roles.includes(r));
    if (!hasRole) {
      throw new ForbiddenException(
        `Necesitas uno de estos roles: ${requiredRoles.join(', ')}`,
      );
    }

    return true;
  }
}
