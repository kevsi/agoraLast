import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import * as jwt from 'jsonwebtoken';

interface JwtPayload {
  sub: number;
  username: string;
  role: string;
}

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
})
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log(`[Socket] Client connecté : ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`[Socket] Client déconnecté : ${client.id}`);
  }

  /**
   * Extrait et vérifie le token JWT du client WebSocket
   * @returns Le payload décodé ou null si invalide
   */
  private verifySocketToken(client: Socket): JwtPayload | null {
    const token =
      client.handshake.auth?.token ||
      client.handshake.headers?.authorization?.split(' ')[1];
    const secret = process.env.JWT_SECRET;

    if (!token || !secret) {
      return null;
    }

    try {
      return jwt.verify(token, secret) as unknown as JwtPayload;
    } catch (e) {
      return null;
    }
  }

  @SubscribeMessage('joinRoom')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() room: string,
  ) {
    const payload = this.verifySocketToken(client);
    if (!payload) {
      return { error: 'Unauthorized: invalid token' };
    }
    client.join(room);
    return { event: 'joined', room };
  }

  @SubscribeMessage('leaveRoom')
  handleLeaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() room: string,
  ) {
    const payload = this.verifySocketToken(client);
    if (!payload) {
      return { error: 'Unauthorized: invalid token' };
    }
    client.leave(room);
    return { event: 'left', room };
  }

  @SubscribeMessage('notification')
  handleNotification(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: number; message: string },
  ) {
    const payload = this.verifySocketToken(client);
    if (!payload) {
      return { error: 'Unauthorized: invalid token' };
    }
    this.server.to(`user_${data.userId}`).emit('notification', data.message);
  }

  emitToUser(userId: number, event: string, data: any) {
    this.server.to(`user_${userId}`).emit(event, data);
  }

  emitToRoom(room: string, event: string, data: any) {
    this.server.to(room).emit(event, data);
  }

  // ─── APPELLÉ PAR LE CRAWLER ───
  emitNewArticle(article: any) {
    this.server.emit('new_article', {
      id: article.id,
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      zone: article.zone,
      category: article.category || 'actualite',
      coverImage: article.coverImage,
      sourceName: article.sourceName,
      createdAt: article.createdAt,
    });
    console.log(`[Socket] Émis new_article : ${article.title}`);
  }

  // ─── COMMENTAIRES ───
  emitNewComment(targetId: number, comment: any) {
    this.server
      .to(`content_${targetId}`)
      .emit(`new_comment_${targetId}`, comment);
  }

  emitCommentLiked(commentId: number, count: number) {
    this.server.emit('comment_liked', { commentId, count });
  }

  // ─── AVIS VOTES ───
  emitAvisVote(articleId: number, results: any) {
    this.server
      .to(`content_${articleId}`)
      .emit(`avis_vote_${articleId}`, results);
  }

  // ─── ROOM MANAGEMENT ───
  @SubscribeMessage('joinContent')
  handleJoinContent(
    @ConnectedSocket() client: Socket,
    @MessageBody() contentId: number,
  ) {
    // Vérification JWT requise
    const payload = this.verifySocketToken(client);
    if (!payload) {
      client.emit('error', { message: 'Unauthorized: invalid token' });
      client.disconnect();
      return { error: 'Unauthorized: invalid token' };
    }
    client.join(`content_${contentId}`);
    return { event: 'joined', room: `content_${contentId}` };
  }

  @SubscribeMessage('leaveContent')
  handleLeaveContent(
    @ConnectedSocket() client: Socket,
    @MessageBody() contentId: number,
  ) {
    // Vérification JWT requise
    const payload = this.verifySocketToken(client);
    if (!payload) {
      client.emit('error', { message: 'Unauthorized: invalid token' });
      client.disconnect();
      return { error: 'Unauthorized: invalid token' };
    }
    client.leave(`content_${contentId}`);
    return { event: 'left', room: `content_${contentId}` };
  }
}
