import {
  CanActivate, createParamDecorator, ExecutionContext, ForbiddenException, Injectable,
  SetMetadata, UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Role } from '../database/entities';

type Policy = Role | 'public' | 'authenticated';
export type Actor = { userId: number; role: Role };
type AuthRequest = { headers: { authorization?: string }; actor: Actor };

const policyKey = Symbol('access');
export const Access = (policy: Policy) => SetMetadata(policyKey, policy);
export const CurrentUser = createParamDecorator(
  (_: unknown, context: ExecutionContext) => context.switchToHttp().getRequest<AuthRequest>().actor,
);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const policy = this.reflector.getAllAndOverride<Policy>(policyKey, [context.getHandler(), context.getClass()]);
    if (policy === 'public') return true;

    const request = context.switchToHttp().getRequest<AuthRequest>();
    const match = request.headers.authorization?.match(/^Bearer (\S+)$/i);
    const unauthorized = () => new UnauthorizedException({
      message: 'Authentication is required',
      errors: ['The access token is missing, invalid, or expired'],
    });
    if (!match) throw unauthorized();

    let claims: { sub: number; role: Role };
    try {
      claims = await this.jwt.verifyAsync(match[1], { algorithms: ['HS256'], issuer: 'galatayo' });
    } catch {
      throw unauthorized();
    }
    if (!Number.isInteger(claims.sub) || claims.sub < 1 || !['admin', 'traveler'].includes(claims.role)) {
      throw unauthorized();
    }
    if ((policy === 'admin' || policy === 'traveler') && claims.role !== policy) {
      throw new ForbiddenException('This role cannot access this resource');
    }
    request.actor = { userId: claims.sub, role: claims.role };
    return true;
  }
}
