import type {
  BodyType,
  Condition,
  MustHaveFeature,
  OwnershipExperience,
  Priority,
  Traffic,
  WizardState,
} from './types'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000'

export const steps = [
  { key: 'budget', label: 'Budget' },
  { key: 'lifestyle', label: 'Lifestyle' },
  { key: 'driving', label: 'Driving' },
  { key: 'filters', label: 'Filters' },
  { key: 'review', label: 'Review' },
] as const

export const initialState: WizardState = {
  minBudget: 250000,
  maxBudget: 800000,
  stretchBudget: true,
  minSeats: 4,
  condition: 'Almost New',
  traffic: 'Heavy City Traffic',
  priority: 'Economy',
  ownershipExperience: 'Reliable',
  minSafety: 4,
  bodyType: 'SUV',
  mustHaveFeatures: ['Automatic Transmission', 'Reverse Camera'],
}

export const seatOptions = [
  {
    title: 'Just me or my partner',
    description: 'Compact picks, easy parking, no strict seating demand.',
    value: 2,
  },
  {
    title: 'Family of 3-4',
    description: 'Comfortable rear-seat room and daily practicality.',
    value: 4,
  },
  {
    title: 'Large family',
    description: 'Need 6 or more seats and a more versatile cabin.',
    value: 6,
  },
] as const

export const conditionOptions: Array<{
  title: string
  description: string
  value: Condition
}> = [
  {
    title: 'Almost New',
    description: 'Prioritize lower age, fewer kilometers, and newer feel.',
    value: 'Almost New',
  },
  {
    title: 'Well Used',
    description: 'Balanced value from proven cars under seven years old.',
    value: 'Well Used',
  },
  {
    title: 'Any Condition',
    description: 'Stay flexible and let value lead the shortlist.',
    value: 'Any Condition',
  },
]

export const trafficOptions: Array<{
  title: string
  description: string
  value: Traffic
}> = [
  {
    title: 'Heavy city traffic',
    description: 'The engine should favor automatics and low-stress crawling.',
    value: 'Heavy City Traffic',
  },
  {
    title: 'Short city commutes',
    description: 'Keep things efficient for quick errands and short hops.',
    value: 'Short City Commutes',
  },
  {
    title: 'Mixed / highway',
    description: 'A balanced daily drive with some longer stretches.',
    value: 'Mixed/Highway',
  },
  {
    title: 'Long highway commutes',
    description: 'Prioritize strong cruising and long-distance comfort.',
    value: 'Long Daily Highway Commutes',
  },
]

export const priorityOptions: Array<{
  title: string
  description: string
  value: Priority
}> = [
  {
    title: 'Economy & low fuel bills',
    description: 'Mileage matters most.',
    value: 'Economy',
  },
  {
    title: 'Balanced everyday drive',
    description: 'Enough efficiency and enough punch.',
    value: 'Balanced',
  },
  {
    title: 'Power & performance',
    description: 'Bias the shortlist toward stronger engines and output.',
    value: 'Performance',
  },
]

export const ownershipOptions: Array<{
  title: string
  description: string
  value: OwnershipExperience
}> = [
  {
    title: "It's incredibly reliable",
    description: 'Favor review language around reliability and lower upkeep.',
    value: 'Reliable',
  },
  {
    title: 'It feels premium and comfortable',
    description: 'Pull options that sound more plush and polished.',
    value: 'Premium',
  },
  {
    title: "It's really fun to drive",
    description: 'Look for cars with more energetic ownership feedback.',
    value: 'Fun',
  },
]

export const bodyTypeOptions: Array<{
  title: string
  description: string
  glyph: string
  value: BodyType
}> = [
  { title: 'SUV', description: 'Tall stance, commanding feel.', glyph: '▣', value: 'SUV' },
  { title: 'Sedan', description: 'Clean profile and highway poise.', glyph: '▭', value: 'Sedan' },
  { title: 'Hatchback', description: 'City-friendly and efficient.', glyph: '▤', value: 'Hatchback' },
  { title: 'MUV', description: 'Extra seating and versatility.', glyph: '▥', value: 'MUV' },
  { title: 'Open to anything', description: 'No body-style filter.', glyph: '◌', value: 'Open' },
]

export const featureOptions: MustHaveFeature[] = [
  'Automatic Transmission',
  'Sunroof',
  'Touchscreen Infotainment',
  'Rear AC Vents',
  '6 Airbags',
  'Reverse Camera',
]
