import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ReactionsService } from './reactions.service';
import { CreateReactionDto } from './dto/create-reaction.dto';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { Public } from '../../shared/decorators/public.decorator';

@Controller('reactions')
export class ReactionsController {
  constructor(private readonly reactionsService: ReactionsService) {}

  @Get('target/:targetId/:targetType')
  @Public()
  async findByTarget(
    @Param('targetId', ParseIntPipe) targetId: number,
    @Param('targetType') targetType: string,
  ) {
    return this.reactionsService.findByTarget(targetId, targetType);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @Body() createReactionDto: CreateReactionDto,
    @Request() req: any,
  ) {
    return this.reactionsService.create(createReactionDto, req.user.id);
  }

  @Delete()
  @UseGuards(JwtAuthGuard)
  async remove(
    @Body() body: { targetId: number; targetType: string },
    @Request() req: any,
  ) {
    return this.reactionsService.remove(
      req.user.id,
      body.targetId,
      body.targetType,
    );
  }
}
