import { Controller, Get, Query } from '@nestjs/common';
import { Public } from '../../shared/decorators/public.decorator';
import { HallOfFameService } from './hall-of-fame.service';

@Controller('hall-of-fame')
export class HallOfFameController {
  constructor(private readonly hallOfFameService: HallOfFameService) {}

  @Get()
  @Public()
  async getHallOfFame(
    @Query('period') period?: 'week' | 'month' | 'alltime',
  ) {
    const validPeriod = period && ['week', 'month', 'alltime'].includes(period)
      ? period
      : 'week';
    return this.hallOfFameService.getHallOfFame(validPeriod);
  }
}
