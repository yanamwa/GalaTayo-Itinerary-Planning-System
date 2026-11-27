import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { z } from 'zod';
import { pagination } from '../common/http';
import type { CategoryInput, DestinationInput, DestinationQuery } from './catalog.dto';
import { CatalogRepository } from './catalog.repository';

@Injectable()
export class CatalogService {
  constructor(private readonly catalog: CatalogRepository) {}

  listCategories(query: z.infer<typeof pagination>) {
    return this.catalog.listCategories(query);
  }

  async createCategory(input: CategoryInput) {
    if (await this.catalog.categoryNameUsed(input.categoryName)) throw new ConflictException('Category already exists');
    return this.catalog.createCategory(input);
  }

  listDestinations(query: DestinationQuery) {
    return this.catalog.listDestinations(query);
  }

  async getDestination(destinationId: number) {
    const destination = await this.catalog.getDestination(destinationId);
    if (!destination) throw new NotFoundException('Destination not found');
    return destination;
  }

  private async validateDestination(input: DestinationInput) {
    if (!(await this.catalog.categoryExists(input.categoryId))) {
      throw new BadRequestException({
        message: 'Invalid destination information',
        errors: ['categoryId must refer to an existing category'],
      });
    }
    if (input.openingTime && input.closingTime && input.openingTime >= input.closingTime) {
      throw new BadRequestException('closingTime must be later than openingTime');
    }
  }

  async createDestination(input: DestinationInput) {
    await this.validateDestination(input);
    return this.catalog.createDestination(input);
  }

  async replaceDestination(destinationId: number, input: DestinationInput) {
    await this.getDestination(destinationId);
    await this.validateDestination(input);
    return this.catalog.replaceDestination(destinationId, input);
  }
}
