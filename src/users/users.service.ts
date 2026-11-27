import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { Actor } from '../auth/auth.guard';
import { User } from '../database/entities';
import { ProfilePatch, UsersRepository } from './users.repository';

export function profile(user: User) {
  const { userId, fullName, username, email, role, dateRegistered } = user;
  return { userId, fullName, username, email, role, dateRegistered };
}

@Injectable()
export class UsersService {
  constructor(private readonly users: UsersRepository) {}

  async get(actor: Actor, userId: number) {
    if (actor.role !== 'admin' && actor.userId !== userId) {
      throw new ForbiddenException('You can only view your own profile');
    }
    const user = await this.users.find(userId);
    if (!user) throw new NotFoundException('User not found');
    return profile(user);
  }

  async update(actor: Actor, userId: number, data: ProfilePatch) {
    if (actor.userId !== userId) throw new ForbiddenException('You can only update your own profile');
    if (data.email && await this.users.identityUsed(userId, 'email', data.email)) {
      throw new ConflictException('Email already registered');
    }
    if (data.username && await this.users.identityUsed(userId, 'username', data.username)) {
      throw new ConflictException('Username already registered');
    }
    await this.users.update(userId, data);
    return this.get(actor, userId);
  }
}
