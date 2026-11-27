import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import type { z } from 'zod';
import { pageOptions, pagination } from '../common/http';
import { Destination, DestinationCategory, Itinerary, ItineraryDetail } from '../database/entities';

@Injectable()
export class ItinerariesRepository {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Itinerary) private readonly trips: Repository<Itinerary>,
    @InjectRepository(ItineraryDetail) private readonly visits: Repository<ItineraryDetail>,
  ) {}

  list(userId: number, query: z.infer<typeof pagination>) {
    return this.trips.find({ where: { userId }, ...pageOptions(query), order: { itineraryId: 'DESC' } });
  }

  find(userId: number, itineraryId: number, manager?: EntityManager) {
    const where = { userId, itineraryId };
    if (manager) {
      return manager.getRepository(Itinerary).findOne({ where, lock: { mode: 'pessimistic_write' } });
    }
    return this.trips.findOneBy(where);
  }

  save(trip: Partial<Itinerary>, manager?: EntityManager) {
    const repository = manager?.getRepository(Itinerary) ?? this.trips;
    return repository.save(repository.create(trip));
  }

  async remove(itineraryId: number, manager: EntityManager) {
    await manager.getRepository(Itinerary).delete({ itineraryId });
  }

  listDetails(itineraryId: number, query: z.infer<typeof pagination>) {
    return this.visits.find({ where: { itineraryId }, order: { visitOrder: 'ASC' }, ...pageOptions(query) });
  }

  allDetails(itineraryId: number, manager: EntityManager) {
    return manager.getRepository(ItineraryDetail).findBy({ itineraryId });
  }

  findDetail(itineraryId: number, detailId: number, manager?: EntityManager) {
    return (manager?.getRepository(ItineraryDetail) ?? this.visits).findOneBy({ itineraryId, detailId });
  }

  saveDetail(detail: Partial<ItineraryDetail>, manager: EntityManager) {
    const repository = manager.getRepository(ItineraryDetail);
    return repository.save(repository.create(detail));
  }

  async removeDetail(itineraryId: number, detailId: number, manager: EntityManager) {
    await manager.getRepository(ItineraryDetail).delete({ itineraryId, detailId });
  }

  destinationExists(destinationId: number, manager: EntityManager) {
    return manager.getRepository(Destination).existsBy({ destinationId });
  }

  categoryCount(categoryIds: number[]) {
    return this.dataSource.getRepository(DestinationCategory).countBy({ categoryId: In(categoryIds) });
  }

  candidates(cityMunicipality: string, categoryIds: number[], totalBudget: number) {
    return this.dataSource.getRepository(Destination).createQueryBuilder('destination')
      .where('destination.cityMunicipality = :city', { city: cityMunicipality })
      .andWhere('destination.categoryId IN (:...categoryIds)', { categoryIds })
      .andWhere('destination.estimatedCost <= :totalBudget', { totalBudget })
      .orderBy('destination.estimatedCost', 'ASC')
      .addOrderBy('destination.destinationId', 'ASC')
      .getMany();
  }

  transaction<T>(work: (manager: EntityManager) => Promise<T>) {
    return this.dataSource.transaction(work);
  }
}
