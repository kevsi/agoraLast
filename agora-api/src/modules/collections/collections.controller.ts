import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { CollectionsService } from './collections.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';

@Controller('collections')
export class CollectionsController {
  constructor(private readonly collectionsService: CollectionsService) {}

  @Post()
  create(
    @Body()
    body: {
      userId: number;
      name: string;
      articleIds: string[];
      isPublic: boolean;
    },
  ) {
    return this.collectionsService.createCollection(
      body.userId,
      body.name,
      body.articleIds,
      body.isPublic,
    );
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMyCollections(@Request() req: any) {
    return this.collectionsService.getCollections(req.user.id);
  }

  @Get(':userId')
  getCollections(@Param('userId') userId: number) {
    return this.collectionsService.getCollections(userId);
  }

  @Patch(':id')
  update(
    @Param('id') id: number,
    @Body() body: { name: string; articleIds: string[]; isPublic: boolean },
  ) {
    return this.collectionsService.updateCollection(
      id,
      body.name,
      body.articleIds,
      body.isPublic,
    );
  }

  @Delete(':id')
  delete(@Param('id') id: number) {
    return this.collectionsService.deleteCollection(id);
  }
}
