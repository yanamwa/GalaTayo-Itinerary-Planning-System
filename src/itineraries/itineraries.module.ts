import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Itinerary, ItineraryDetail } from '../database/entities';
import { DetailsController } from './details.controller';
import { ItinerariesController } from './itineraries.controller';
import { ItinerariesRepository } from './itineraries.repository';
import { ItinerariesService } from './itineraries.service';

@Module({
  imports: [TypeOrmModule.forFeature([Itinerary, ItineraryDetail])],
  controllers: [ItinerariesController, DetailsController],
  providers: [ItinerariesRepository, ItinerariesService],
})
export class ItinerariesModule {}
