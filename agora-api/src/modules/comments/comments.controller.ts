import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto, UpdateCommentDto } from './dto/create-comment.dto';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { Public } from '../../shared/decorators/public.decorator';
import { AdminGuard } from '../../shared/guards/admin.guard';

@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get()
  @Public()
  async getComments(
    @Query('targetId', ParseIntPipe) targetId: number,
    @Query('targetType') targetType: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Request() req?: any,
  ) {
    const pageNum = page ? parseInt(page) : 1;
    const limitNum = limit ? parseInt(limit) : 10;
    const userId = req?.user?.id;

    return this.commentsService.getComments(
      targetId,
      targetType,
      pageNum,
      limitNum,
      userId,
    );
  }

  @Get(':id/replies')
  @Public()
  async getReplies(
    @Param('id', ParseIntPipe) id: number,
    @Request() req?: any,
  ) {
    const userId = req?.user?.id;
    return this.commentsService.getReplies(id, userId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @Body() createCommentDto: CreateCommentDto,
    @Request() req: any,
  ) {
    return this.commentsService.createComment(createCommentDto, req.user.id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCommentDto: UpdateCommentDto,
    @Request() req: any,
  ) {
    return this.commentsService.updateComment(
      id,
      updateCommentDto,
      req.user.id,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    await this.commentsService.deleteComment(id, req.user.id);
    return { success: true };
  }

  @Post(':id/like')
  @UseGuards(JwtAuthGuard)
  async like(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.commentsService.likeComment(id, req.user.id);
  }

  @Delete(':id/like')
  @UseGuards(JwtAuthGuard)
  async unlike(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.commentsService.unlikeComment(id, req.user.id);
  }

  @Post(':id/pin')
  @UseGuards(JwtAuthGuard)
  async pinComment(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.commentsService.pinComment(id, req.user.id);
  }

  @Delete(':id/pin')
  @UseGuards(JwtAuthGuard)
  async unpinComment(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
  ) {
    return this.commentsService.unpinComment(id, req.user.id);
  }

  @Get('moderation/queue')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getModerationQueue() {
    return this.commentsService.getModerationQueue();
  }
}
