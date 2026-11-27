import { randomBytes } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { UsersRepository } from '../users/users.repository';
import { profile } from '../users/users.service';

@Injectable()
export class AuthService {
  private readonly fallbackHash = hash(randomBytes(32).toString('hex'), 12);

  constructor(private readonly users: UsersRepository, private readonly jwt: JwtService) {}

  async login(email: string, password: string) {
    const user = await this.users.findForLogin(email);
    const valid = await compare(password, user?.passwordHash ?? await this.fallbackHash);
    if (!user || !valid) throw new UnauthorizedException('Invalid email or password');
    return {
      accessToken: await this.jwt.signAsync({ sub: user.userId, role: user.role }),
      tokenType: 'Bearer',
      expiresIn: 3600,
      user: profile(user),
    };
  }
}
