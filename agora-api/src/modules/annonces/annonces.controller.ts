import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Query,
  Body,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AnnoncesService } from './annonces.service';
import { CreateAnnonceDto } from './dto/create-annonce.dto';
import { UpdateAnnonceDto } from './dto/update-annonce.dto';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { Public } from '../../shared/decorators/public.decorator';

@Controller('annonces')
export class AnnoncesController {
  constructor(private readonly annoncesService: AnnoncesService) {}

  @Get()
  @Public()
  async findAll(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.annoncesService.findAll(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 10,
    );
  }

  @Get(':id')
  @Public()
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.annoncesService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @Body() createAnnonceDto: CreateAnnonceDto,
    @Request() req: any,
  ) {
    return this.annoncesService.create(createAnnonceDto, req.user.id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() updateAnnonceDto: UpdateAnnonceDto,
  ) {
    return this.annoncesService.update(+id, updateAnnonceDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string) {
    return this.annoncesService.remove(+id);
  }

  @Post(':id/share')
  @Public()
  async shareAnnonce(@Param('id', ParseIntPipe) id: number) {
    return this.annoncesService.incrementShares(id);
  }
}
