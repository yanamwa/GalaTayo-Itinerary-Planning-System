import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { pageOptions, pagination } from '../common/http';
import { Destination, DestinationCategory } from '../database/entities';
import type { z } from 'zod';
import type { CategoryInput, DestinationInput, DestinationQuery } from './catalog.dto';

@Injectable()
export class CatalogRepository {
  constructor(
    @InjectRepository(DestinationCategory) private readonly categories: Repository<DestinationCategory>,
    @InjectRepository(Destination) private readonly destinations: Repository<Destination>,
  ) {}

  listCategories(query: z.infer<typeof pagination>) {
    return this.categories.find({ ...pageOptions(query), order: { categoryId: 'ASC' } });
  }

  categoryExists(categoryId: number) {
    return this.categories.existsBy({ categoryId });
  }

  categoryNameUsed(categoryName: string) {
    return this.categories.existsBy({ categoryName });
  }

  createCategory(data: CategoryInput) {
    return this.categories.save(this.categories.create(data));
  }

  listDestinations(params: DestinationQuery) {
    const query = this.destinations.createQueryBuilder('destination');
    if (params.categoryId) query.andWhere('destination.categoryId = :categoryId', { categoryId: params.categoryId });
    if (params.cityMunicipality) {
      query.andWhere('destination.cityMunicipality = :city', { city: params.cityMunicipality });
    }
    if (params.search) {
      query.andWhere(
        '(LOCATE(:search, destination.destinationName) > 0 OR LOCATE(:search, destination.description) > 0)',
        { search: params.search },
      );
    }
    const { skip, take } = pageOptions(params);
    return query.orderBy(`destination.${params.sortBy}`, params.order === 'asc' ? 'ASC' : 'DESC')
      .addOrderBy('destination.destinationId', 'ASC').skip(skip).take(take).getMany();
  }

  getDestination(destinationId: number) {
    return this.destinations.findOneBy({ destinationId });
  }

  async createDestination(data: DestinationInput) {
    const destination = await this.destinations.save(this.destinations.create(data));
    return this.destinations.findOneByOrFail({ destinationId: destination.destinationId });
  }

  async replaceDestination(destinationId: number, data: DestinationInput) {
    await this.destinations.update(destinationId, data);
    return this.destinations.findOneByOrFail({ destinationId });
  }
}
