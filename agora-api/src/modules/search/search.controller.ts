import { Controller, Get, Query } from '@nestjs/common';
import { Public } from '../../shared/decorators/public.decorator';
import { SearchService } from './search.service';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @Public()
  async search(@Query('q') query: string, @Query('type') type?: string) {
    return this.searchService.search(query, type);
  }
}
