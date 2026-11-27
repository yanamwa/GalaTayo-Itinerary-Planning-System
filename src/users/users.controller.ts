import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser } from '../auth/auth.guard';
import type { Actor } from '../auth/auth.guard';
import { email, id, nonempty, parse, text } from '../common/http';
import { UsersService } from './users.service';

const profilePatch = z.strictObject({
  fullName: text(100),
  username: text(50),
  email,
}).partial().refine(nonempty, 'Send at least one editable field');

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get(':userId')
  get(@CurrentUser() actor: Actor, @Param('userId') userId: string) {
    return this.users.get(actor, id(userId, 'userId'));
  }

  @Patch(':userId')
  update(@CurrentUser() actor: Actor, @Param('userId') userId: string, @Body() body: unknown) {
    return this.users.update(actor, id(userId, 'userId'), parse(profilePatch, body));
  }
}
