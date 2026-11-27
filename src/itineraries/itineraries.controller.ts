import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { Access, CurrentUser } from '../auth/auth.guard';
import type { Actor } from '../auth/auth.guard';
import { id, pagination, parse } from '../common/http';
import { previewInput, tripInput, tripPatch } from './itineraries.dto';
import { ItinerariesService } from './itineraries.service';

@Controller('itineraries')
@Access('traveler')
export class ItinerariesController {
  constructor(private readonly itineraries: ItinerariesService) {}

  @Get()
  list(@CurrentUser() actor: Actor, @Query() query: unknown) {
    return this.itineraries.list(actor.userId, parse(pagination, query, 'Invalid pagination'));
  }

  @Post()
  create(@CurrentUser() actor: Actor, @Body() body: unknown) {
    return this.itineraries.create(actor.userId, parse(tripInput, body));
  }

  @Post('preview')
  @HttpCode(200)
  preview(@Body() body: unknown) {
    return this.itineraries.preview(parse(previewInput, body));
  }

  @Get(':itineraryId')
  get(@CurrentUser() actor: Actor, @Param('itineraryId') itineraryId: string) {
    return this.itineraries.get(actor.userId, id(itineraryId, 'itineraryId'));
  }

  @Put(':itineraryId')
  replace(@CurrentUser() actor: Actor, @Param('itineraryId') itineraryId: string, @Body() body: unknown) {
    return this.itineraries.update(actor.userId, id(itineraryId, 'itineraryId'), parse(tripInput, body));
  }

  @Patch(':itineraryId')
  update(@CurrentUser() actor: Actor, @Param('itineraryId') itineraryId: string, @Body() body: unknown) {
    return this.itineraries.update(actor.userId, id(itineraryId, 'itineraryId'), parse(tripPatch, body));
  }

  @Delete(':itineraryId')
  @HttpCode(204)
  remove(@CurrentUser() actor: Actor, @Param('itineraryId') itineraryId: string) {
    return this.itineraries.remove(actor.userId, id(itineraryId, 'itineraryId'));
  }
}
