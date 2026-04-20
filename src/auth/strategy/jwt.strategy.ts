// jwt.strategy.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';

export interface JwtUser {
  userId: number;
  roles: string[];
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: any): Promise<JwtUser> {
    // Validaciones básicas
    if (!payload.sub || !payload.rol) {
      throw new UnauthorizedException('Token inválido');
    }

    const roles: string[] = [];

    // Si hay fecha de expiración y sigue vigente, se acepta el rol
    if (payload.fecha_expiracion) {
      const exp = new Date(payload.fecha_expiracion);
      if (exp > new Date()) {
        roles.push(payload.rol);
      } else {
        throw new UnauthorizedException('Rol temporal expirado');
      }
    } else {
      // Rol definitivo
      roles.push(payload.rol);
    }

    return {
      userId: payload.sub,
      roles,
    };
  }
}
