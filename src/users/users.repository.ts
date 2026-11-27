import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { User } from '../database/entities';

export type ProfilePatch = Partial<Pick<User, 'fullName' | 'username' | 'email'>>;

@Injectable()
export class UsersRepository {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  find(userId: number) {
    return this.users.findOneBy({ userId });
  }

  findForLogin(email: string) {
    return this.users.createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();
  }

  identityUsed(userId: number, field: 'email' | 'username', value: string) {
    return this.users.existsBy({ userId: Not(userId), [field]: value });
  }

  update(userId: number, data: ProfilePatch) {
    return this.users.update(userId, data);
  }
}
