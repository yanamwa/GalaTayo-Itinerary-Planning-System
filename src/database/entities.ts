import {
  Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Unique,
  ValueTransformer,
} from 'typeorm';

export type Role = 'traveler' | 'admin';

const decimal: ValueTransformer = {
  to: (value: number | null) => value,
  from: (value: string | null) => value === null ? null : Number(value),
};

@Entity('users')
export class User {
  @PrimaryGeneratedColumn() userId!: number;
  @Column({ length: 100 }) fullName!: string;
  @Column({ length: 50, unique: true }) username!: string;
  @Column({ length: 150, unique: true }) email!: string;
  @Column({ length: 255, select: false }) passwordHash!: string;
  @Column({ type: 'varchar', length: 20 }) role!: Role;
  @Column('datetime') dateRegistered!: Date;

  @OneToMany(() => Itinerary, itinerary => itinerary.user)
  itineraries?: Itinerary[];
}

@Entity('destination_categories')
export class DestinationCategory {
  @PrimaryGeneratedColumn() categoryId!: number;
  @Column({ length: 80, unique: true }) categoryName!: string;
  @Column({ type: 'varchar', length: 255, nullable: true }) description!: string | null;

  @OneToMany(() => Destination, destination => destination.category)
  destinations?: Destination[];
}

@Entity('destinations')
export class Destination {
  @PrimaryGeneratedColumn() destinationId!: number;
  @Column('int') categoryId!: number;
  @Column({ length: 100 }) destinationName!: string;
  @Column({ length: 100 }) description!: string;
  @Column({ length: 255 }) address!: string;
  @Column({ length: 100 }) cityMunicipality!: string;
  @Column('decimal', { precision: 9, scale: 6, nullable: true, transformer: decimal })
  latitude!: number | null;
  @Column('decimal', { precision: 9, scale: 6, nullable: true, transformer: decimal })
  longitude!: number | null;
  @Column('time', { nullable: true }) openingTime!: string | null;
  @Column('time', { nullable: true }) closingTime!: string | null;
  @Column('decimal', { precision: 10, scale: 2, transformer: decimal }) estimatedCost!: number;

  @ManyToOne(() => DestinationCategory, category => category.destinations, { nullable: false })
  @JoinColumn({ name: 'categoryId' })
  category?: DestinationCategory;

  @OneToMany(() => ItineraryDetail, detail => detail.destination)
  visits?: ItineraryDetail[];
}

@Entity('itineraries')
export class Itinerary {
  @PrimaryGeneratedColumn() itineraryId!: number;
  @Column('int') userId!: number;
  @Column({ length: 150 }) itineraryName!: string;
  @Column('date') startDate!: string;
  @Column('date') endDate!: string;
  @Column('decimal', { precision: 10, scale: 2, transformer: decimal }) totalBudget!: number;
  @Column('datetime') dateCreated!: Date;

  @ManyToOne(() => User, user => user.itineraries, { nullable: false })
  @JoinColumn({ name: 'userId' })
  user?: User;

  @OneToMany(() => ItineraryDetail, detail => detail.itinerary)
  details?: ItineraryDetail[];
}

@Entity('itinerary_details')
@Unique('uq_visit_order', ['itineraryId', 'visitOrder'])
export class ItineraryDetail {
  @PrimaryGeneratedColumn() detailId!: number;
  @Column('int') itineraryId!: number;
  @Column('int') destinationId!: number;
  @Column('date') visitDate!: string;
  @Column('time') arrivalTime!: string;
  @Column('time') departureTime!: string;
  @Column('int') visitOrder!: number;
  @Column('decimal', { precision: 10, scale: 2, transformer: decimal }) estimatedExpense!: number;
  @Column({ type: 'varchar', length: 500, nullable: true }) notes!: string | null;

  @ManyToOne(() => Itinerary, itinerary => itinerary.details, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'itineraryId' })
  itinerary?: Itinerary;

  @ManyToOne(() => Destination, destination => destination.visits, { nullable: false })
  @JoinColumn({ name: 'destinationId' })
  destination?: Destination;
}

export const entities = [User, DestinationCategory, Destination, Itinerary, ItineraryDetail];
