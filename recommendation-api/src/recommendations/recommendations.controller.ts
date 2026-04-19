import { Body, Controller, Get, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  RecommendationOptionsDto,
  RecommendationRequestDto,
  RecommendationResponseDto,
} from './recommendation.types';
import { RecommendationsService } from './recommendations.service';

@ApiTags('Recommendations')
@Controller('recommendations')
export class RecommendationsController {
  constructor(
    private readonly recommendationsService: RecommendationsService,
  ) {}

  @ApiOperation({
    summary: 'Get recommendation filter options',
    description:
      'Returns the enum-backed filter values that the frontend can use to build the questionnaire UI.',
  })
  @ApiOkResponse({
    description: 'Available filter options.',
    type: RecommendationOptionsDto,
  })
  @Get('options')
  getOptions() {
    return this.recommendationsService.getOptions();
  }

  @ApiOperation({
    summary: 'Get ranked car recommendations',
    description:
      'Applies budget, safety, seating, condition, feature filters, and weighted scoring to return a ranked shortlist of used cars.',
  })
  @ApiBody({
    type: RecommendationRequestDto,
    examples: {
      familyCommute: {
        summary: 'Family commuter example',
        value: {
          minBudget: 300000,
          maxBudget: 800000,
          stretchBudget: true,
          minSeats: 4,
          minSafety: 4,
          condition: 'Almost New',
          traffic: 'Heavy City Traffic',
          priority: 'Economy',
          ownershipExperience: 'Reliable',
          bodyType: 'SUV',
          mustHaveFeatures: ['Automatic Transmission', 'Reverse Camera'],
          limit: 5,
        },
      },
    },
  })
  @ApiOkResponse({
    description: 'Ranked recommendation shortlist.',
    type: RecommendationResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      'Returned when numeric bounds or enum-like values are invalid for the scoring engine.',
  })
  @Post()
  getRecommendations(@Body() body: RecommendationRequestDto) {
    return this.recommendationsService.getRecommendations(body);
  }
}
