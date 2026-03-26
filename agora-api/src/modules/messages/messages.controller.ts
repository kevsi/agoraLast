import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  UseGuards,
  Request,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';

@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get('conversations/:userId')
  @UseGuards(JwtAuthGuard)
  getConversations(@Param('userId') userId: number, @Request() req: any) {
    // Vérifier que l'utilisateur ne demande que ses propres conversations
    if (req.user.id !== userId) {
      return [];
    }
    return this.messagesService.getConversations(userId);
  }

  @Get(':conversationId')
  @UseGuards(JwtAuthGuard)
  getMessages(
    @Param('conversationId') conversationId: number,
    @Request() req: any,
  ) {
    return this.messagesService.getMessages(conversationId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  sendMessage(
    @Body() body: { receiverId: number; content: string },
    @Request() req: any,
  ) {
    return this.messagesService.sendMessage(
      req.user.id,
      body.receiverId,
      body.content,
    );
  }

  @Patch('read/:messageId')
  @UseGuards(JwtAuthGuard)
  markAsRead(@Param('messageId') messageId: number, @Request() req: any) {
    return this.messagesService.markAsRead(messageId);
  }
}
