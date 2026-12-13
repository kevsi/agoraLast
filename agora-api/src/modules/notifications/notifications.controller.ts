import {
  Controller,
  Get,
  Put,
  Param,
  Query,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';

interface AuthRequest {
  user: { id: number };
}

/**
 * Toutes les routes sont derrière le JWT et le destinataire vient du token.
 *
 * Avant (audit du 2026-12-13), le contrôleur lisait `userId` dans la query
 * (`GET /notifications?userId=1`) ou dans le body (`PUT`), sans aucun garde :
 * n'importe qui lisait les notifications d'un autre compte, et l'appel
 * légitime du panneau (`/notifications` sans query) partait en 500
 * (`parseInt(undefined)` → `NaN` → `invalid input syntax for type integer`).
 */
@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  async findByUser(
    @Request() req: AuthRequest,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.notificationsService.findByUser(
      req.user.id,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 10,
    );
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: AuthRequest,
  ) {
    return this.notificationsService.findOneForUser(id, req.user.id);
  }

  @Put(':id/read')
  async markAsRead(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: AuthRequest,
  ) {
    return this.notificationsService.markAsRead(id, req.user.id);
  }

  @Put('read-all')
  async markAllAsRead(@Request() req: AuthRequest) {
    return this.notificationsService.markAllAsRead(req.user.id);
  }
}
