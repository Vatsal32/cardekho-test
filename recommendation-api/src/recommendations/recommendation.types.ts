import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export const BODY_TYPES = ['Hatchback', 'Sedan', 'SUV', 'MUV', 'Open'] as const;
export const CONDITIONS = ['Almost New', 'Well Used', 'Any Condition'] as const;
export const TRAFFIC_PATTERNS = [
  'Heavy City Traffic',
  'Short City Commutes',
  'Mixed/Highway',
  'Long Daily Highway Commutes',
] as const;
export const DRIVING_PRIORITIES = [
  'Economy',
  'Balanced',
  'Performance',
] as const;
export const OWNERSHIP_EXPERIENCES = ['Reliable', 'Premium', 'Fun'] as const;
export const MUST_HAVE_FEATURES = [
  'Automatic Transmission',
  'Sunroof',
  'Touchscreen Infotainment',
  'Rear AC Vents',
  '6 Airbags',
  'Reverse Camera',
] as const;

export type BodyTypePreference = (typeof BODY_TYPES)[number];
export type ConditionPreference = (typeof CONDITIONS)[number];
export type TrafficPattern = (typeof TRAFFIC_PATTERNS)[number];
export type DrivingPriority = (typeof DRIVING_PRIORITIES)[number];
export type OwnershipExperience = (typeof OWNERSHIP_EXPERIENCES)[number];
export type MustHaveFeature = (typeof MUST_HAVE_FEATURES)[number];

export class RecommendationRequestDto {
  @ApiPropertyOptional({
    description: 'Optional lower bound for the shortlist budget in INR.',
    example: 300000,
    minimum: 0,
  })
  minBudget?: number;

  @ApiProperty({
    description: 'Maximum budget in INR before optional stretch is applied.',
    example: 800000,
    minimum: 1,
  })
  maxBudget: number;

  @ApiPropertyOptional({
    description: 'Allows the engine to stretch the upper budget by 10 percent.',
    example: true,
    default: false,
  })
  stretchBudget?: boolean;

  @ApiPropertyOptional({
    description: 'Minimum seating requirement.',
    example: 4,
    minimum: 1,
  })
  minSeats?: number;

  @ApiPropertyOptional({
    description: 'Minimum acceptable safety rating.',
    example: 4,
    minimum: 1,
    maximum: 5,
  })
  minSafety?: number;

  @ApiPropertyOptional({
    description: 'Vehicle condition preference.',
    enum: CONDITIONS,
    example: 'Almost New',
  })
  condition?: ConditionPreference;

  @ApiPropertyOptional({
    description: 'Typical daily driving pattern.',
    enum: TRAFFIC_PATTERNS,
    example: 'Heavy City Traffic',
  })
  traffic?: TrafficPattern;

  @ApiPropertyOptional({
    description: 'Primary driving preference used for ranking.',
    enum: DRIVING_PRIORITIES,
    example: 'Economy',
  })
  priority?: DrivingPriority;

  @ApiPropertyOptional({
    description: 'Desired ownership sentiment derived from review text.',
    enum: OWNERSHIP_EXPERIENCES,
    example: 'Reliable',
  })
  ownershipExperience?: OwnershipExperience;

  @ApiPropertyOptional({
    description:
      'Preferred body style. Use Open to avoid filtering by body type.',
    enum: BODY_TYPES,
    example: 'SUV',
  })
  bodyType?: BodyTypePreference;

  @ApiPropertyOptional({
    description: 'Hard filters that every returned car must satisfy.',
    enum: MUST_HAVE_FEATURES,
    isArray: true,
    example: ['Automatic Transmission', 'Reverse Camera'],
  })
  mustHaveFeatures?: MustHaveFeature[];

  @ApiPropertyOptional({
    description: 'Maximum number of recommendations to return.',
    example: 5,
    minimum: 1,
    maximum: 10,
  })
  limit?: number;
}

export class RecommendationFiltersDto {
  @ApiProperty({ example: 300000 })
  minBudget: number;

  @ApiProperty({ example: 800000 })
  maxBudget: number;

  @ApiProperty({ example: 880000 })
  effectiveMaxBudget: number;

  @ApiProperty({ example: 4 })
  minSeats: number;

  @ApiProperty({ example: 4 })
  minSafety: number;

  @ApiProperty({ enum: CONDITIONS, example: 'Almost New' })
  condition: ConditionPreference;

  @ApiProperty({ enum: TRAFFIC_PATTERNS, example: 'Heavy City Traffic' })
  traffic: TrafficPattern;

  @ApiProperty({ enum: DRIVING_PRIORITIES, example: 'Economy' })
  priority: DrivingPriority;

  @ApiProperty({ enum: OWNERSHIP_EXPERIENCES, example: 'Reliable' })
  ownershipExperience: OwnershipExperience;

  @ApiProperty({ enum: BODY_TYPES, example: 'SUV' })
  bodyType: BodyTypePreference;

  @ApiProperty({
    enum: MUST_HAVE_FEATURES,
    isArray: true,
    example: ['Automatic Transmission', 'Reverse Camera'],
  })
  mustHaveFeatures: MustHaveFeature[];
}

export class RecommendationItemDto {
  @ApiProperty({
    example: '2fef18f3-38b4-4df5-a9fc-286c69942d17',
  })
  id: string;

  @ApiProperty({ example: 241 })
  serialNo: number;

  @ApiProperty({ example: 'Hyundai Creta SX Optional' })
  carName: string;

  @ApiProperty({ example: 'Hyundai' })
  brand: string;

  @ApiProperty({ example: 'Creta' })
  model: string;

  @ApiProperty({ example: 'SUV' })
  bodyType: string;

  @ApiProperty({ example: 'Dealer' })
  sellerType: string;

  @ApiProperty({ example: 'Petrol' })
  fuelType: string;

  @ApiProperty({ example: 'Automatic' })
  transmissionType: string;

  @ApiProperty({ example: 3 })
  vehicleAge: number;

  @ApiProperty({ example: 16.8 })
  mileage: number;

  @ApiProperty({ example: 1497 })
  engine: number;

  @ApiProperty({ example: 113.4 })
  maxPower: number;

  @ApiProperty({ example: 5 })
  seats: number;

  @ApiProperty({ example: 28500 })
  kmDriven: number;

  @ApiProperty({ example: 825000 })
  sellingPrice: number;

  @ApiProperty({ example: 4 })
  safetyRatings: number;

  @ApiProperty({
    example:
      'Bought this Hyundai Creta used. It has been very reliable. Great for everyday ownership.',
  })
  userReview: string;

  @ApiProperty({
    type: [String],
    example: [
      'Automatic Transmission',
      'Touchscreen Infotainment',
      'Reverse Camera',
    ],
  })
  features: string[];

  @ApiProperty({ example: 79 })
  matchScore: number;

  @ApiProperty({
    type: [String],
    example: [
      'SUV body style matches the preference.',
      'Automatic transmission suits heavy traffic driving.',
      'Safety rating is 4/5.',
    ],
  })
  reasons: string[];
}

export class RecommendationResponseDto {
  @ApiProperty({ type: RecommendationFiltersDto })
  filters: RecommendationFiltersDto;

  @ApiProperty({ example: 5 })
  count: number;

  @ApiProperty({ type: RecommendationItemDto, isArray: true })
  recommendations: RecommendationItemDto[];
}

export class RecommendationOptionsDto {
  @ApiProperty({ enum: BODY_TYPES, isArray: true })
  bodyTypes: BodyTypePreference[];

  @ApiProperty({ enum: CONDITIONS, isArray: true })
  conditions: ConditionPreference[];

  @ApiProperty({ enum: TRAFFIC_PATTERNS, isArray: true })
  trafficPatterns: TrafficPattern[];

  @ApiProperty({ enum: DRIVING_PRIORITIES, isArray: true })
  priorities: DrivingPriority[];

  @ApiProperty({ enum: OWNERSHIP_EXPERIENCES, isArray: true })
  ownershipExperiences: OwnershipExperience[];

  @ApiProperty({ enum: MUST_HAVE_FEATURES, isArray: true })
  mustHaveFeatures: MustHaveFeature[];
}
