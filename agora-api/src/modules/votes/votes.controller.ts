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
import { VotesService } from './votes.service';
import { CreateVoteDto } from './dto/create-vote.dto';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { Public } from '../../shared/decorators/public.decorator';

@Controller('votes')
export class VotesController {
  constructor(private readonly votesService: VotesService) {}

  @Get('target/:targetId/:targetType')
  @Public()
  async findByTarget(
    @Param('targetId', ParseIntPipe) targetId: number,
    @Param('targetType') targetType: string,
  ) {
    return this.votesService.findByTarget(targetId, targetType);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() createVoteDto: CreateVoteDto, @Request() req: any) {
    return this.votesService.create(createVoteDto, req.user.id);
  }

  @Delete()
  @UseGuards(JwtAuthGuard)
  async remove(
    @Body() body: { targetId: number; targetType: string },
    @Request() req: any,
  ) {
    return this.votesService.remove(
      req.user.id,
      body.targetId,
      body.targetType,
    );
  }
}
