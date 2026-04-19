import type { Dispatch, SetStateAction } from 'react'

export type Condition = 'Almost New' | 'Well Used' | 'Any Condition'
export type Traffic =
  | 'Heavy City Traffic'
  | 'Short City Commutes'
  | 'Mixed/Highway'
  | 'Long Daily Highway Commutes'
export type Priority = 'Economy' | 'Balanced' | 'Performance'
export type OwnershipExperience = 'Reliable' | 'Premium' | 'Fun'
export type BodyType = 'Hatchback' | 'Sedan' | 'SUV' | 'MUV' | 'Open'
export type MustHaveFeature =
  | 'Automatic Transmission'
  | 'Sunroof'
  | 'Touchscreen Infotainment'
  | 'Rear AC Vents'
  | '6 Airbags'
  | 'Reverse Camera'

export type RecommendationFilters = {
  minBudget: number
  maxBudget: number
  effectiveMaxBudget: number
  minSeats: number
  minSafety: number
  condition: Condition
  traffic: Traffic
  priority: Priority
  ownershipExperience: OwnershipExperience
  bodyType: BodyType
  mustHaveFeatures: MustHaveFeature[]
}

export type RecommendationItem = {
  id: string
  carName: string
  brand: string
  model: string
  bodyType: string
  sellerType: string
  fuelType: string
  transmissionType: string
  vehicleAge: number
  mileage: number
  engine: number
  maxPower: number
  seats: number
  kmDriven: number
  sellingPrice: number
  safetyRatings: number
  userReview: string
  features: string[]
  matchScore: number
  reasons: string[]
}

export type RecommendationResponse = {
  filters: RecommendationFilters
  count: number
  recommendations: RecommendationItem[]
}

export type WizardState = {
  minBudget: number
  maxBudget: number
  stretchBudget: boolean
  minSeats: number
  condition: Condition
  traffic: Traffic
  priority: Priority
  ownershipExperience: OwnershipExperience
  minSafety: number
  bodyType: BodyType
  mustHaveFeatures: MustHaveFeature[]
}

export type WizardSetter = Dispatch<SetStateAction<WizardState>>

export type ChoiceCardProps<T extends string | number> = {
  title: string
  description: string
  value: T
  selected: boolean
  onSelect: (value: T) => void
  accent?: string
}
