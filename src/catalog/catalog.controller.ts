import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { Access } from '../auth/auth.guard';
import { id, pagination, parse } from '../common/http';
import { categoryInput, destinationCreate, destinationQuery, destinationReplace } from './catalog.dto';
import { CatalogService } from './catalog.service';

@Controller()
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('destination-categories')
  @Access('public')
  listCategories(@Query() query: unknown) {
    return this.catalog.listCategories(parse(pagination, query, 'Invalid pagination'));
  }

  @Post('destination-categories')
  @Access('admin')
  createCategory(@Body() body: unknown) {
    return this.catalog.createCategory(parse(categoryInput, body));
  }

  @Get('destinations')
  @Access('public')
  listDestinations(@Query() query: unknown) {
    return this.catalog.listDestinations(parse(destinationQuery, query, 'Invalid filter value'));
  }

  @Get('destinations/:destinationId')
  @Access('public')
  getDestination(@Param('destinationId') destinationId: string) {
    return this.catalog.getDestination(id(destinationId, 'destinationId'));
  }

  @Post('destinations')
  @Access('admin')
  createDestination(@Body() body: unknown) {
    return this.catalog.createDestination(parse(destinationCreate, body));
  }

  @Put('destinations/:destinationId')
  @Access('admin')
  replaceDestination(@Param('destinationId') destinationId: string, @Body() body: unknown) {
    return this.catalog.replaceDestination(id(destinationId, 'destinationId'), parse(destinationReplace, body));
  }
}
