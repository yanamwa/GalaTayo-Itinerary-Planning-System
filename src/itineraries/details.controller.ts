import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { Access, CurrentUser } from '../auth/auth.guard';
import type { Actor } from '../auth/auth.guard';
import { id, pagination, parse } from '../common/http';
import { detailInput, detailPatch } from './itineraries.dto';
import { ItinerariesService } from './itineraries.service';

@Controller('itineraries/:itineraryId/details')
@Access('traveler')
export class DetailsController {
  constructor(private readonly itineraries: ItinerariesService) {}

  @Get()
  list(@CurrentUser() actor: Actor, @Param('itineraryId') itineraryId: string, @Query() query: unknown) {
    return this.itineraries.listDetails(actor.userId, id(itineraryId, 'itineraryId'), parse(pagination, query, 'Invalid pagination'));
  }

  @Post()
  create(@CurrentUser() actor: Actor, @Param('itineraryId') itineraryId: string, @Body() body: unknown) {
    return this.itineraries.createDetail(actor.userId, id(itineraryId, 'itineraryId'), parse(detailInput, body));
  }

  @Get(':detailId')
  get(@CurrentUser() actor: Actor, @Param('itineraryId') itineraryId: string, @Param('detailId') detailId: string) {
    return this.itineraries.getDetail(actor.userId, id(itineraryId, 'itineraryId'), id(detailId, 'detailId'));
  }

  @Patch(':detailId')
  update(
    @CurrentUser() actor: Actor, @Param('itineraryId') itineraryId: string,
    @Param('detailId') detailId: string, @Body() body: unknown,
  ) {
    return this.itineraries.updateDetail(
      actor.userId, id(itineraryId, 'itineraryId'), id(detailId, 'detailId'), parse(detailPatch, body),
    );
  }

  @Delete(':detailId')
  @HttpCode(204)
  remove(@CurrentUser() actor: Actor, @Param('itineraryId') itineraryId: string, @Param('detailId') detailId: string) {
    return this.itineraries.removeDetail(actor.userId, id(itineraryId, 'itineraryId'), id(detailId, 'detailId'));
  }
}
