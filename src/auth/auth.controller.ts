import { Body, Controller, Header, HttpCode, Post } from '@nestjs/common';
import { z } from 'zod';
import { email, parse } from '../common/http';
import { Access } from './auth.guard';
import { AuthService } from './auth.service';

const credentials = z.strictObject({
  email,
  password: z.string().min(1).max(72).refine(value => Buffer.byteLength(value) <= 72, 'Maximum 72 UTF-8 bytes'),
});

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Access('public')
  @Post('login')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  login(@Body() body: unknown) {
    const { email, password } = parse(credentials, body);
    return this.auth.login(email, password);
  }
}
