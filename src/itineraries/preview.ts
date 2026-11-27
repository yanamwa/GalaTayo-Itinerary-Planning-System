import { BadRequestException } from '@nestjs/common';
import type { Destination } from '../database/entities';
import type { PreviewInput } from './itineraries.dto';

const dayMs = 24 * 60 * 60 * 1000;
const slots = [
  { arrivalTime: '09:00:00', departureTime: '10:00:00' },
  { arrivalTime: '11:00:00', departureTime: '12:00:00' },
  { arrivalTime: '14:00:00', departureTime: '15:00:00' },
];

export const cents = (amount: number) => Math.round(amount * 100);

export function travelDays(startDate: string, endDate: string) {
  const days = (Date.parse(endDate) - Date.parse(startDate)) / dayMs + 1;
  if (days < 1) {
    throw new BadRequestException({
      message: 'Invalid itinerary dates',
      errors: ['endDate cannot be earlier than startDate'],
    });
  }
  return days;
}

export function buildPreview(input: PreviewInput, destinations: Destination[], days: number) {
  let remaining = cents(input.totalBudget);
  const used = new Set<number>();
  const details = [];
  for (let day = 0; day < days; day += 1) {
    const visitDate = new Date(Date.parse(input.startDate) + day * dayMs).toISOString().slice(0, 10);
    for (const slot of slots) {
      const destination = destinations.find(candidate =>
        !used.has(candidate.destinationId) &&
        cents(candidate.estimatedCost) <= remaining &&
        (!candidate.openingTime || candidate.openingTime <= slot.arrivalTime) &&
        (!candidate.closingTime || candidate.closingTime >= slot.departureTime),
      );
      if (!destination) continue;
      used.add(destination.destinationId);
      remaining -= cents(destination.estimatedCost);
      details.push({
        destinationId: destination.destinationId,
        destinationName: destination.destinationName,
        visitDate,
        ...slot,
        visitOrder: details.length + 1,
        estimatedExpense: destination.estimatedCost,
        notes: null,
      });
    }
    if (used.size === destinations.length) break;
  }
  return {
    ...input,
    details,
    totalEstimatedExpense: (cents(input.totalBudget) - remaining) / 100,
    remainingBudget: remaining / 100,
  };
}
