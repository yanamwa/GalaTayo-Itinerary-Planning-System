import {
  ArgumentsHost, BadRequestException, Catch, ExceptionFilter, HttpException, HttpStatus,
  InternalServerErrorException, Logger,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { z } from 'zod';

export function parse<T>(schema: z.ZodType<T>, data: unknown, message = 'Invalid input'): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new BadRequestException({
      message,
      errors: result.error.issues.map(issue => {
        const field = issue.path.join('.');
        return field ? `${field}: ${issue.message}` : issue.message;
      }),
    });
  }
  return result.data;
}

export const text = (max: number) => z.string().trim().min(1).max(max);
export const identifier = z.number().int().min(1).max(2147483647);
const positiveInteger = (schema: z.ZodNumber) =>
  z.string().regex(/^[1-9]\d*$/, 'Expected a positive integer').transform(Number).pipe(schema);

export function id(value: unknown, field: string): number {
  return parse(positiveInteger(identifier), value, `Invalid ${field}`);
}

export const pagination = z.strictObject({
  page: positiveInteger(z.number().int().min(1).max(1000000)).default(1),
  limit: positiveInteger(z.number().int().min(1).max(100)).default(20),
});

export function pageOptions({ page, limit }: z.infer<typeof pagination>) {
  return { skip: (page - 1) * limit, take: limit };
}

export const money = z.number().min(0).max(99999999.99).refine(
  value => Math.abs(value * 100 - Math.round(value * 100)) < 0.000003,
  'Use at most two decimal places',
);

export const calendarDate = z.iso.date().refine(value => value >= '1000-01-01', 'Year must be 1000 or later');
export const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/, 'Use HH:mm:ss');
export const email = z.string().trim().max(150).pipe(z.email()).transform(value => value.toLowerCase());
export const nonempty = (value: object) => Object.keys(value).length > 0;

@Catch()
export class ApiErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiErrorFilter.name);

  catch(error: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse();
    const driverCode = error instanceof QueryFailedError
      ? (error.driverError as { code?: string }).code
      : undefined;

    let statusCode: number;
    let message: string;
    let errors: string[] = [];
    if (error instanceof HttpException) {
      statusCode = error.getStatus();
      const body = error.getResponse();
      const details = typeof body === 'string' ? { message: body } : body as {
        message?: string;
        errors?: string[];
      };
      message = details.message || error.message;
      errors = details.errors || [];
    } else if (driverCode === 'ER_DUP_ENTRY') {
      statusCode = HttpStatus.CONFLICT;
      message = 'A unique field already exists';
    } else if (driverCode === 'ER_NO_REFERENCED_ROW_2' || driverCode === 'ER_ROW_IS_REFERENCED_2') {
      statusCode = HttpStatus.CONFLICT;
      message = 'A related database record changed';
    } else {
      const fallback = new InternalServerErrorException();
      statusCode = fallback.getStatus();
      message = fallback.message;
      this.logger.error(error instanceof Error ? error.name : 'Unexpected error');
    }
    response.status(statusCode).json({ success: false, statusCode, message, errors, timestamp: new Date().toISOString() });
  }
}
