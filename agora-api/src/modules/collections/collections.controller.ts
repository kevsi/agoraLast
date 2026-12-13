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
  ParseIntPipe,
} from '@nestjs/common';
import { CollectionsService } from './collections.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';

@Controller('collections')
export class CollectionsController {
  constructor(private readonly collectionsService: CollectionsService) {}

  /**
   * Le proprietaire vient du JWT, plus du body (audit du 2026-12-13) :
   * `userId` accepte tel quel permettait de creer une collection au nom
   * d'un autre compte, et un `articleIds` absent faisait planter le service.
   */
  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Request() req: any,
    @Body() body: { name: string; articleIds?: string[]; isPublic?: boolean },
  ) {
    return this.collectionsService.createCollection(
      req.user.id,
      body.name,
      body.articleIds ?? [],
      body.isPublic ?? false,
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
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
    @Body() body: { name: string; articleIds?: string[]; isPublic?: boolean },
  ) {
    return this.collectionsService.updateCollection(
      id,
      req.user.id,
      body.name,
      body.articleIds ?? [],
      body.isPublic ?? false,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  delete(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.collectionsService.deleteCollection(id, req.user.id);
  }
}
