import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { UsedCar } from '../entities/used-car.entity';
import {
  BODY_TYPES,
  CONDITIONS,
  DRIVING_PRIORITIES,
  MUST_HAVE_FEATURES,
  OWNERSHIP_EXPERIENCES,
  RecommendationRequestDto,
  TRAFFIC_PATTERNS,
  type BodyTypePreference,
  type ConditionPreference,
  type DrivingPriority,
  type MustHaveFeature,
  type OwnershipExperience,
  type TrafficPattern,
} from './recommendation.types';

type NormalizedRecommendationRequest = {
  minBudget: number;
  maxBudget: number;
  effectiveMaxBudget: number;
  minSeats: number;
  minSafety: number;
  condition: ConditionPreference;
  traffic: TrafficPattern;
  priority: DrivingPriority;
  ownershipExperience: OwnershipExperience;
  bodyType: BodyTypePreference;
  mustHaveFeatures: MustHaveFeature[];
  limit: number;
};

type RecommendationResponseItem = {
  id: string;
  serialNo: number;
  carName: string;
  brand: string;
  model: string;
  bodyType: string;
  sellerType: string;
  fuelType: string;
  transmissionType: string;
  vehicleAge: number;
  mileage: number;
  engine: number;
  maxPower: number;
  seats: number;
  kmDriven: number;
  sellingPrice: number;
  safetyRatings: number;
  userReview: string;
  features: string[];
  matchScore: number;
  reasons: string[];
};

type RecommendationRawRow = {
  match_score: number | string;
};

@Injectable()
export class RecommendationsService {
  constructor(
    @InjectRepository(UsedCar)
    private readonly usedCarRepository: Repository<UsedCar>,
  ) {}

  async getRecommendations(payload: RecommendationRequestDto) {
    const request = this.normalizeRequest(payload);
    const query = this.buildRecommendationQuery(request);
    const fetchLimit = Math.max(request.limit * 4, 15);
    const { entities, raw } = await query
      .limit(fetchLimit)
      .getRawAndEntities<RecommendationRawRow>();

    const recommendations: RecommendationResponseItem[] = [];
    const seenModels = new Set<string>();

    entities.forEach((car, index) => {
      const dedupeKey = `${car.brand}:${car.model}`.toLowerCase();

      if (
        seenModels.has(dedupeKey) ||
        recommendations.length >= request.limit
      ) {
        return;
      }

      seenModels.add(dedupeKey);
      recommendations.push(
        this.toRecommendationItem(
          car,
          Number(raw[index]?.match_score ?? 0),
          request,
        ),
      );
    });

    return {
      filters: {
        minBudget: request.minBudget,
        maxBudget: request.maxBudget,
        effectiveMaxBudget: request.effectiveMaxBudget,
        minSeats: request.minSeats,
        minSafety: request.minSafety,
        condition: request.condition,
        traffic: request.traffic,
        priority: request.priority,
        ownershipExperience: request.ownershipExperience,
        bodyType: request.bodyType,
        mustHaveFeatures: request.mustHaveFeatures,
      },
      count: recommendations.length,
      recommendations,
    };
  }

  getOptions() {
    return {
      bodyTypes: BODY_TYPES,
      conditions: CONDITIONS,
      trafficPatterns: TRAFFIC_PATTERNS,
      priorities: DRIVING_PRIORITIES,
      ownershipExperiences: OWNERSHIP_EXPERIENCES,
      mustHaveFeatures: MUST_HAVE_FEATURES,
    };
  }

  private normalizeRequest(
    payload: RecommendationRequestDto,
  ): NormalizedRecommendationRequest {
    const maxBudget = Number(payload.maxBudget);

    if (!Number.isFinite(maxBudget) || maxBudget <= 0) {
      throw new BadRequestException('maxBudget must be a positive number.');
    }

    const minBudget = Number(payload.minBudget ?? 0);
    const minSeats = Number(payload.minSeats ?? 2);
    const minSafety = Number(payload.minSafety ?? 1);
    const limit = Number(payload.limit ?? 5);
    const effectiveMaxBudget = payload.stretchBudget
      ? maxBudget * 1.1
      : maxBudget;

    if (Number.isNaN(minBudget) || minBudget < 0) {
      throw new BadRequestException('minBudget must be 0 or greater.');
    }

    if (minBudget > effectiveMaxBudget) {
      throw new BadRequestException(
        'minBudget cannot be greater than the effective max budget.',
      );
    }

    if (!Number.isInteger(minSeats) || minSeats < 1) {
      throw new BadRequestException(
        'minSeats must be an integer greater than 0.',
      );
    }

    if (!Number.isInteger(minSafety) || minSafety < 1 || minSafety > 5) {
      throw new BadRequestException(
        'minSafety must be an integer between 1 and 5.',
      );
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 10) {
      throw new BadRequestException(
        'limit must be an integer between 1 and 10.',
      );
    }

    return {
      minBudget,
      maxBudget,
      effectiveMaxBudget,
      minSeats,
      minSafety,
      condition: payload.condition ?? 'Any Condition',
      traffic: payload.traffic ?? 'Mixed/Highway',
      priority: payload.priority ?? 'Balanced',
      ownershipExperience: payload.ownershipExperience ?? 'Reliable',
      bodyType: payload.bodyType ?? 'Open',
      mustHaveFeatures: payload.mustHaveFeatures ?? [],
      limit,
    };
  }

  private buildRecommendationQuery(
    request: NormalizedRecommendationRequest,
  ): SelectQueryBuilder<UsedCar> {
    const query = this.usedCarRepository.createQueryBuilder('car');

    query
      .where('car.selling_price >= :minBudget', {
        minBudget: request.minBudget,
      })
      .andWhere('car.selling_price <= :effectiveMaxBudget', {
        effectiveMaxBudget: request.effectiveMaxBudget,
      })
      .andWhere('car.seats >= :minSeats', { minSeats: request.minSeats })
      .andWhere('car.safety_ratings >= :minSafety', {
        minSafety: request.minSafety,
      });

    if (request.bodyType !== 'Open') {
      query.andWhere('car.body_type = :bodyType', {
        bodyType: request.bodyType,
      });
    }

    if (request.condition === 'Almost New') {
      query
        .andWhere('car.vehicle_age <= :almostNewAge', { almostNewAge: 3 })
        .andWhere('car.km_driven <= :almostNewKm', { almostNewKm: 40000 });
    }

    if (request.condition === 'Well Used') {
      query.andWhere('car.vehicle_age <= :wellUsedAge', { wellUsedAge: 7 });
    }

    this.applyFeatureFilters(query, request.mustHaveFeatures);

    const scoreExpressions = [
      'CASE WHEN car.selling_price <= :budgetSweetSpot THEN 10 ELSE 0 END',
      'CASE WHEN car.safety_ratings >= 4 THEN 12 ELSE 4 END',
    ];

    query.setParameter('budgetSweetSpot', request.effectiveMaxBudget * 0.8);

    if (request.bodyType !== 'Open') {
      scoreExpressions.push(
        'CASE WHEN car.body_type = :scoreBodyType THEN 20 ELSE 0 END',
      );
      query.setParameter('scoreBodyType', request.bodyType);
    }

    switch (request.traffic) {
      case 'Heavy City Traffic':
        scoreExpressions.push(
          "CASE WHEN car.transmission_type = 'Automatic' THEN 15 ELSE 0 END",
        );
        break;
      case 'Short City Commutes':
        scoreExpressions.push(
          "CASE WHEN car.fuel_type IN ('Petrol', 'CNG') THEN 12 ELSE 0 END",
        );
        scoreExpressions.push('CASE WHEN car.mileage >= 18 THEN 6 ELSE 0 END');
        break;
      case 'Long Daily Highway Commutes':
      case 'Mixed/Highway':
        scoreExpressions.push(
          "CASE WHEN car.fuel_type = 'Diesel' OR car.engine >= 1400 THEN 12 ELSE 0 END",
        );
        break;
    }

    switch (request.priority) {
      case 'Economy':
        scoreExpressions.push('CASE WHEN car.mileage >= 20 THEN 18 ELSE 0 END');
        scoreExpressions.push(
          "CASE WHEN car.fuel_type IN ('CNG', 'Petrol') THEN 8 ELSE 0 END",
        );
        break;
      case 'Balanced':
        scoreExpressions.push(
          'CASE WHEN car.mileage BETWEEN 15 AND 22 THEN 10 ELSE 0 END',
        );
        scoreExpressions.push(
          'CASE WHEN car.max_power BETWEEN 70 AND 120 THEN 8 ELSE 0 END',
        );
        break;
      case 'Performance':
        scoreExpressions.push(
          'CASE WHEN car.max_power >= 100 THEN 18 ELSE 0 END',
        );
        scoreExpressions.push('CASE WHEN car.engine >= 1400 THEN 8 ELSE 0 END');
        break;
    }

    switch (request.ownershipExperience) {
      case 'Reliable':
        scoreExpressions.push(
          "CASE WHEN car.user_reviews ILIKE '%reliable%' OR car.user_reviews ILIKE '%cheap maintenance%' THEN 16 ELSE 0 END",
        );
        break;
      case 'Premium':
        scoreExpressions.push(
          "CASE WHEN car.user_reviews ILIKE '%comfortable%' OR car.user_reviews ILIKE '%premium%' THEN 16 ELSE 0 END",
        );
        break;
      case 'Fun':
        scoreExpressions.push(
          "CASE WHEN car.user_reviews ILIKE '%fun to drive%' OR car.user_reviews ILIKE '%great handling%' THEN 16 ELSE 0 END",
        );
        break;
    }

    if (request.condition === 'Almost New') {
      scoreExpressions.push('CASE WHEN car.vehicle_age <= 3 THEN 8 ELSE 0 END');
      scoreExpressions.push(
        'CASE WHEN car.km_driven <= 40000 THEN 6 ELSE 0 END',
      );
    } else if (request.condition === 'Well Used') {
      scoreExpressions.push('CASE WHEN car.vehicle_age <= 7 THEN 6 ELSE 0 END');
    }

    query
      .addSelect(`(${scoreExpressions.join(' + ')})`, 'match_score')
      .orderBy('match_score', 'DESC')
      .addOrderBy('car.safety_ratings', 'DESC')
      .addOrderBy('car.selling_price', 'ASC');

    if (request.priority === 'Economy') {
      query.addOrderBy('car.mileage', 'DESC');
    }

    if (request.priority === 'Performance') {
      query.addOrderBy('car.max_power', 'DESC');
    }

    return query;
  }

  private applyFeatureFilters(
    query: SelectQueryBuilder<UsedCar>,
    features: MustHaveFeature[],
  ): void {
    for (const feature of features) {
      switch (feature) {
        case 'Automatic Transmission':
          query.andWhere("car.transmission_type = 'Automatic'");
          break;
        case 'Sunroof':
          query.andWhere('car.has_sunroof = TRUE');
          break;
        case 'Touchscreen Infotainment':
          query.andWhere('car.has_touchscreen = TRUE');
          break;
        case 'Rear AC Vents':
          query.andWhere('car.has_rear_ac = TRUE');
          break;
        case '6 Airbags':
          query.andWhere('car.has_6_airbags = TRUE');
          break;
        case 'Reverse Camera':
          query.andWhere('car.has_reverse_camera = TRUE');
          break;
      }
    }
  }

  private toRecommendationItem(
    car: UsedCar,
    rawScore: number,
    request: NormalizedRecommendationRequest,
  ): RecommendationResponseItem {
    return {
      id: car.id,
      serialNo: car.serial_no,
      carName: car.car_name,
      brand: car.brand,
      model: car.model,
      bodyType: car.body_type,
      sellerType: car.seller_type,
      fuelType: car.fuel_type,
      transmissionType: car.transmission_type,
      vehicleAge: car.vehicle_age,
      mileage: Number(car.mileage),
      engine: car.engine,
      maxPower: Number(car.max_power),
      seats: car.seats,
      kmDriven: car.km_driven,
      sellingPrice: Number(car.selling_price),
      safetyRatings: car.safety_ratings,
      userReview: car.user_reviews,
      features: this.getFeatures(car),
      matchScore: Math.max(0, Math.min(100, Math.round(rawScore))),
      reasons: this.buildReasons(car, request),
    };
  }

  private getFeatures(car: UsedCar): string[] {
    const features: string[] = [];

    if (car.transmission_type === 'Automatic') {
      features.push('Automatic Transmission');
    }

    if (car.has_sunroof) {
      features.push('Sunroof');
    }

    if (car.has_touchscreen) {
      features.push('Touchscreen Infotainment');
    }

    if (car.has_rear_ac) {
      features.push('Rear AC Vents');
    }

    if (car.has_6_airbags) {
      features.push('6 Airbags');
    }

    if (car.has_reverse_camera) {
      features.push('Reverse Camera');
    }

    return features;
  }

  private buildReasons(
    car: UsedCar,
    request: NormalizedRecommendationRequest,
  ): string[] {
    const reasons: string[] = [];

    if (request.bodyType !== 'Open' && car.body_type === request.bodyType) {
      reasons.push(`${car.body_type} body style matches the preference.`);
    }

    if (
      request.traffic === 'Heavy City Traffic' &&
      car.transmission_type === 'Automatic'
    ) {
      reasons.push('Automatic transmission suits heavy traffic driving.');
    }

    if (request.priority === 'Economy' && Number(car.mileage) >= 20) {
      reasons.push('Mileage is strong for an economy-focused shortlist.');
    }

    if (request.priority === 'Performance' && Number(car.max_power) >= 100) {
      reasons.push('Power output supports a performance-oriented choice.');
    }

    if (
      request.ownershipExperience === 'Reliable' &&
      /reliable|cheap maintenance/i.test(car.user_reviews)
    ) {
      reasons.push('Review text signals reliability and lower upkeep.');
    }

    if (
      request.ownershipExperience === 'Premium' &&
      /comfortable|premium/i.test(car.user_reviews)
    ) {
      reasons.push(
        'Review text points to a more comfortable cabin experience.',
      );
    }

    if (
      request.ownershipExperience === 'Fun' &&
      /fun to drive|great handling/i.test(car.user_reviews)
    ) {
      reasons.push('Review text highlights driving engagement.');
    }

    if (car.safety_ratings >= Math.max(4, request.minSafety)) {
      reasons.push(`Safety rating is ${car.safety_ratings}/5.`);
    }

    if (Number(car.selling_price) <= request.effectiveMaxBudget * 0.8) {
      reasons.push('Pricing sits comfortably under the top budget.');
    }

    if (reasons.length === 0) {
      reasons.push(
        'This car passed the budget, safety, and fit filters cleanly.',
      );
    }

    return reasons;
  }
}
