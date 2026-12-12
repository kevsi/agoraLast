import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  ForbiddenException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { AdminGuard } from '../../shared/guards/admin.guard';
import { AdminService } from './admin.service';
import { Role } from '../../shared/decorators/roles.decorator';
import { Roles } from '../../shared/decorators/roles.decorator';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ============ DASHBOARD ============
  @Get('stats')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getStats() {
    return this.adminService.getStats();
  }

  // ============ USERS ============
  @Get('users')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getUsers(
    @Query('page') page?: string,
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('status') status?: string,
  ) {
    return this.adminService.getUsers(
      page ? parseInt(page) : 1,
      search,
      role,
      status,
    );
  }

  @Get('users/:id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getUser(@Param('id') id: string) {
    return this.adminService.getUserById(parseInt(id));
  }

  @Patch('users/:id/role')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async updateUserRole(
    @Param('id') id: string,
    @Body() body: { role: Role },
    @Req() req: any,
  ) {
    return this.adminService.updateUserRole(
      parseInt(id),
      body.role,
      req.user.id,
    );
  }

  @Patch('users/:id/ban')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async banUser(
    @Param('id') id: string,
    @Body() body: { reason: string; duration?: number },
    @Req() req: any,
  ) {
    return this.adminService.banUser(
      parseInt(id),
      body.reason,
      body.duration,
      req.user.id,
    );
  }

  @Patch('users/:id/unban')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async unbanUser(@Param('id') id: string, @Req() req: any) {
    return this.adminService.unbanUser(parseInt(id), req.user.id);
  }

  @Delete('users/:id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async deleteUser(@Param('id') id: string, @Req() req: any) {
    return this.adminService.deleteUser(
      parseInt(id),
      req.user.id,
      req.user.role,
    );
  }

  // ============ ARTICLES ============
  @Get('articles')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getArticles(
    @Query('page') page?: string,
    @Query('zone') zone?: string,
    @Query('status') status?: string,
  ) {
    return this.adminService.getArticles(
      page ? parseInt(page) : 1,
      zone,
      status,
    );
  }

  @Patch('articles/:id/status')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async updateArticleStatus(
    @Param('id') id: string,
    @Body() body: { status: 'published' | 'hidden' | 'deleted' },
    @Req() req: any,
  ) {
    return this.adminService.updateArticleStatus(
      parseInt(id),
      body.status,
      req.user.id,
    );
  }

  @Delete('articles/:id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async deleteArticle(@Param('id') id: string, @Req() req: any) {
    return this.adminService.updateArticleStatus(
      parseInt(id),
      'deleted',
      req.user.id,
    );
  }

  // ============ ANNONCES ============
  @Get('annonces')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getAnnonces(
    @Query('page') page?: string,
    @Query('status') status?: string,
  ) {
    return this.adminService.getAnnonces(page ? parseInt(page) : 1, status);
  }

  @Patch('annonces/:id/status')
  async updateAnnonceStatus(
    @Param('id') id: string,
    @Body() body: { isActive: boolean },
    @Req() req: any,
  ) {
    return this.adminService.updateAnnonceStatus(
      parseInt(id),
      body.isActive,
      req.user.id,
    );
  }

  @Delete('annonces/:id')
  async deleteAnnonce(@Param('id') id: string, @Req() req: any) {
    return this.adminService.deleteAnnonce(parseInt(id), req.user.id);
  }

  // ============ DEBATES ============
  @Get('debates')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getDebates(@Query('page') page?: string) {
    return this.adminService.getDebates(page ? parseInt(page) : 1);
  }

  @Delete('debates/:id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async deleteDebate(@Param('id') id: string, @Req() req: any) {
    return this.adminService.deleteDebate(parseInt(id), req.user.id);
  }

  // ============ SIGNALEMENTS ============
  @Get('signalements')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getSignalements(
    @Query('page') page?: string,
    @Query('status') status?: string,
    @Query('type') type?: string,
  ) {
    return this.adminService.getSignalements(
      page ? parseInt(page) : 1,
      status,
      type,
    );
  }

  @Patch('signalements/:id/resolve')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async resolveSignalement(
    @Param('id') id: string,
    @Body() body: { action: 'ignore' | 'warn' | 'remove' },
    @Req() req: any,
  ) {
    return this.adminService.resolveSignalement(
      parseInt(id),
      body.action,
      req.user.id,
    );
  }

  // ============ ADMINS (Admin only) ============
  @Get('admins')
  @UseGuards(JwtAuthGuard)
  async getAdmins(@Req() req: any) {
    if (req.user.role !== 'admin') {
      throw new ForbiddenException(
        "Seul l'admin peut accéder à cette ressource",
      );
    }
    return this.adminService.getAdmins();
  }

  @Post('admins')
  @UseGuards(JwtAuthGuard)
  async promoteUser(
    @Body() body: { userId: number; role: 'moderator' | 'admin' },
    @Req() req: any,
  ) {
    if (req.user.role !== 'admin') {
      throw new ForbiddenException(
        "Seul l'admin peut promouvoir un utilisateur",
      );
    }
    return this.adminService.promoteUser(body.userId, body.role, req.user.id);
  }

  @Delete('admins/:id')
  @UseGuards(JwtAuthGuard)
  async demoteUser(@Param('id') id: string, @Req() req: any) {
    if (req.user.role !== 'admin') {
      throw new ForbiddenException(
        "Seul l'admin peut rétrograder un utilisateur",
      );
    }
    return this.adminService.demoteUser(parseInt(id), req.user.id);
  }

  // ============ LOGS ============
  @Get('logs')
  @UseGuards(JwtAuthGuard)
  async getLogs(
    @Req() req: any,
    @Query('page') page?: string,
    @Query('adminId') adminId?: string,
    @Query('action') action?: string,
  ) {
    if (req.user.role !== 'admin') {
      throw new ForbiddenException("Seul l'admin peut voir les logs");
    }
    return this.adminService.getLogs(
      page ? parseInt(page) : 1,
      adminId ? parseInt(adminId) : undefined,
      action,
    );
  }
}
