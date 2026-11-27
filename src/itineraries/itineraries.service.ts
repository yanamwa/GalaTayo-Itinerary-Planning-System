import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { z } from 'zod';
import { pagination } from '../common/http';
import type { Itinerary } from '../database/entities';
import type { DetailInput, PreviewInput, TripInput } from './itineraries.dto';
import { ItinerariesRepository } from './itineraries.repository';
import { buildPreview, cents, travelDays } from './preview';

@Injectable()
export class ItinerariesService {
  constructor(private readonly repository: ItinerariesRepository) {}

  list(userId: number, query: z.infer<typeof pagination>) {
    return this.repository.list(userId, query);
  }

  async get(userId: number, itineraryId: number, manager?: EntityManager) {
    const trip = await this.repository.find(userId, itineraryId, manager);
    if (!trip) throw new NotFoundException('Itinerary not found');
    return trip;
  }

  create(userId: number, data: TripInput) {
    travelDays(data.startDate, data.endDate);
    return this.repository.save({ ...data, userId, dateCreated: new Date() });
  }

  update(userId: number, itineraryId: number, data: Partial<TripInput>) {
    return this.repository.transaction(async manager => {
      const trip = Object.assign(await this.get(userId, itineraryId, manager), data);
      travelDays(trip.startDate, trip.endDate);
      const details = await this.repository.allDetails(itineraryId, manager);
      if (details.some(detail => detail.visitDate < trip.startDate || detail.visitDate > trip.endDate)) {
        throw new ConflictException('A scheduled visit would fall outside the new itinerary dates');
      }
      const total = details.reduce((sum, detail) => sum + cents(detail.estimatedExpense), 0);
      if (total > cents(trip.totalBudget)) {
        throw new ConflictException('Scheduled visit expenses exceed the new budget');
      }
      return this.repository.save(trip, manager);
    });
  }

  remove(userId: number, itineraryId: number) {
    return this.repository.transaction(async manager => {
      await this.get(userId, itineraryId, manager);
      await this.repository.remove(itineraryId, manager);
    });
  }

  async listDetails(userId: number, itineraryId: number, query: z.infer<typeof pagination>) {
    await this.get(userId, itineraryId);
    return this.repository.listDetails(itineraryId, query);
  }

  async getDetail(userId: number, itineraryId: number, detailId: number, manager?: EntityManager) {
    await this.get(userId, itineraryId, manager);
    const detail = await this.repository.findDetail(itineraryId, detailId, manager);
    if (!detail) throw new NotFoundException('Scheduled visit not found');
    return detail;
  }

  private async validateDetail(trip: Itinerary, input: DetailInput, manager: EntityManager, detailId?: number) {
    if (input.visitDate < trip.startDate || input.visitDate > trip.endDate) {
      throw new BadRequestException({
        message: 'Invalid visit date',
        errors: ['visitDate must fall within the itinerary startDate and endDate'],
      });
    }
    if (input.departureTime <= input.arrivalTime) {
      throw new BadRequestException('departureTime must be later than arrivalTime');
    }
    if (!(await this.repository.destinationExists(input.destinationId, manager))) {
      throw new BadRequestException('destinationId must refer to an existing destination');
    }
    const otherDetails = (await this.repository.allDetails(trip.itineraryId, manager))
      .filter(detail => detail.detailId !== detailId);
    if (otherDetails.some(detail => detail.visitOrder === input.visitOrder)) {
      throw new ConflictException('visitOrder already exists in this itinerary');
    }
    if (otherDetails.some(detail => detail.visitDate === input.visitDate &&
        detail.arrivalTime < input.departureTime && input.arrivalTime < detail.departureTime)) {
      throw new ConflictException('This visit overlaps another scheduled visit');
    }
    const total = otherDetails.reduce((sum, detail) => sum + cents(detail.estimatedExpense), cents(input.estimatedExpense));
    if (total > cents(trip.totalBudget)) throw new BadRequestException('Scheduled visit expenses exceed the itinerary budget');
  }

  createDetail(userId: number, itineraryId: number, input: DetailInput) {
    return this.repository.transaction(async manager => {
      const trip = await this.get(userId, itineraryId, manager);
      await this.validateDetail(trip, input, manager);
      return this.repository.saveDetail({ ...input, itineraryId }, manager);
    });
  }

  updateDetail(userId: number, itineraryId: number, detailId: number, input: Partial<DetailInput>) {
    return this.repository.transaction(async manager => {
      const trip = await this.get(userId, itineraryId, manager);
      const detail = await this.repository.findDetail(itineraryId, detailId, manager);
      if (!detail) throw new NotFoundException('Scheduled visit not found');
      Object.assign(detail, input);
      await this.validateDetail(trip, detail, manager, detailId);
      return this.repository.saveDetail(detail, manager);
    });
  }

  removeDetail(userId: number, itineraryId: number, detailId: number) {
    return this.repository.transaction(async manager => {
      await this.getDetail(userId, itineraryId, detailId, manager);
      await this.repository.removeDetail(itineraryId, detailId, manager);
    });
  }

  async preview(input: PreviewInput) {
    const days = travelDays(input.startDate, input.endDate);
    if (days > 31) throw new BadRequestException('Preview supports up to 31 inclusive travel days');
    if (await this.repository.categoryCount(input.categoryIds) !== input.categoryIds.length) {
      throw new BadRequestException('Every categoryId must refer to an existing category');
    }
    const destinations = await this.repository.candidates(input.cityMunicipality, input.categoryIds, input.totalBudget);
    return buildPreview(input, destinations, days);
  }
}
