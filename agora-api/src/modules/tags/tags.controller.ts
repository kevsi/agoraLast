import { Controller, Get, Post, Delete, Param, Body } from '@nestjs/common';
import { TagsService } from './tags.service';

@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Get('search/:query')
  search(@Param('query') query: string) {
    return this.tagsService.search(query);
  }

  @Get('popular')
  getPopular() {
    return this.tagsService.getPopular();
  }

  @Post('add')
  addTag(@Body() body: { articleId: number; tag: string }) {
    return this.tagsService.addTag(body.articleId, body.tag);
  }

  @Delete('remove')
  removeTag(@Body() body: { articleId: number; tag: string }) {
    return this.tagsService.removeTag(body.articleId, body.tag);
  }
}
