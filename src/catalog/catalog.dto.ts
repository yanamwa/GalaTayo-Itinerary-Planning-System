import { z } from 'zod';
import { identifier, money, pagination, text, time } from '../common/http';

export const categoryInput = z.strictObject({
  categoryName: text(80),
  description: text(255).nullable().default(null),
});

const destinationFields = z.strictObject({
  categoryId: identifier,
  destinationName: text(100),
  description: text(100),
  address: text(255),
  cityMunicipality: text(100),
  latitude: z.number().min(-90).max(90).nullable(),
  longitude: z.number().min(-180).max(180).nullable(),
  openingTime: time.nullable(),
  closingTime: time.nullable(),
  estimatedCost: money,
});

export const destinationCreate = destinationFields.extend({
  latitude: destinationFields.shape.latitude.default(null),
  longitude: destinationFields.shape.longitude.default(null),
  openingTime: destinationFields.shape.openingTime.default(null),
  closingTime: destinationFields.shape.closingTime.default(null),
});
export const destinationReplace = destinationFields;
export const destinationQuery = pagination.extend({
  categoryId: z.string().regex(/^[1-9]\d*$/).transform(Number).pipe(identifier).optional(),
  cityMunicipality: text(100).optional(),
  search: text(100).optional(),
  sortBy: z.enum(['destinationName', 'estimatedCost']).default('destinationName'),
  order: z.enum(['asc', 'desc']).default('asc'),
});

export type DestinationQuery = z.infer<typeof destinationQuery>;
export type DestinationInput = z.infer<typeof destinationReplace>;
export type CategoryInput = z.infer<typeof categoryInput>;
