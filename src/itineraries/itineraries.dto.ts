import { z } from 'zod';
import { calendarDate, identifier, money, nonempty, text, time } from '../common/http';

export const tripInput = z.strictObject({
  itineraryName: text(150),
  startDate: calendarDate,
  endDate: calendarDate,
  totalBudget: money,
});
export const tripPatch = tripInput.partial().refine(nonempty, 'Send at least one editable field');

const detailFields = z.strictObject({
  destinationId: identifier,
  visitDate: calendarDate,
  arrivalTime: time,
  departureTime: time,
  visitOrder: identifier,
  estimatedExpense: money,
  notes: text(500).nullable(),
});

export const detailInput = z.preprocess(body => {
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      !Object.hasOwn(body, 'destination') || Object.hasOwn(body, 'destinationId')) {
    return body;
  }
  const { destination, ...fields } = body as Record<string, unknown>;
  return { ...fields, destinationId: destination };
}, detailFields.extend({ notes: detailFields.shape.notes.default(null) }));
export const detailPatch = detailFields.partial().refine(nonempty, 'Send at least one editable field');

export const previewInput = tripInput.omit({ itineraryName: true }).extend({
  categoryIds: z.array(identifier).min(1).max(20).refine(ids => new Set(ids).size === ids.length, 'Use distinct category IDs'),
  cityMunicipality: text(100),
});

export type TripInput = z.infer<typeof tripInput>;
export type DetailInput = z.infer<typeof detailInput>;
export type PreviewInput = z.infer<typeof previewInput>;
