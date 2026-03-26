import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Body,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ForumService } from './forum.service';
import { CreateDebatDto } from './dto/create-debat.dto';
import { CreateArgumentDto } from './dto/create-argument.dto';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { Public } from '../../shared/decorators/public.decorator';

@Controller('forum')
export class ForumController {
  constructor(private readonly forumService: ForumService) {}

  @Get('debates')
  @Public()
  async findAllDebates(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.forumService.findAllDebates(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 10,
    );
  }

  @Get('debates/:id')
  @Public()
  async findDebate(@Param('id', ParseIntPipe) id: number) {
    return this.forumService.findDebate(id);
  }

  @Post('debates')
  @UseGuards(JwtAuthGuard)
  async createDebate(
    @Body() createDebatDto: CreateDebatDto,
    @Request() req: any,
  ) {
    return this.forumService.createDebate(createDebatDto, req.user.id);
  }

  @Get('debates/:id/arguments')
  @Public()
  async findArguments(@Param('id', ParseIntPipe) id: number) {
    return this.forumService.findArguments(id);
  }

  @Post('arguments')
  @UseGuards(JwtAuthGuard)
  async createArgument(
    @Body() createArgumentDto: CreateArgumentDto,
    @Request() req: any,
  ) {
    return this.forumService.createArgument(createArgumentDto, req.user.id);
  }

  @Post('debates/:id/share')
  @Public()
  async shareDebate(@Param('id', ParseIntPipe) id: number) {
    return this.forumService.incrementShares(id);
  }
}
