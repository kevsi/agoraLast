import { Injectable } from '@nestjs/common';
import { db } from '../../db';
import { messages, users } from '../../db/schema';
import { eq, or, desc, ne } from 'drizzle-orm';

@Injectable()
export class MessagesService {
  async getConversations(userId: number) {
    try {
      // Récupérer tous les messages où l'utilisateur est soit expéditeur soit destinataire
      const allMessages = await db
        .select({
          id: messages.id,
          senderId: messages.senderId,
          receiverId: messages.receiverId,
          content: messages.content,
          read: messages.read,
          createdAt: messages.createdAt,
          senderUsername: users.username,
          receiverUsername: users.username,
        })
        .from(messages)
        .leftJoin(
          users,
          or(
            eq(messages.senderId, users.id),
            eq(messages.receiverId, users.id),
          ),
        )
        .where(
          or(eq(messages.senderId, userId), eq(messages.receiverId, userId)),
        )
        .orderBy(desc(messages.createdAt));

      // Grouper les messages par conversation et obtenir le dernier message de chaque conversation
      const conversationsMap = new Map();

      for (const message of allMessages) {
        const otherUserId =
          message.senderId === userId ? message.receiverId : message.senderId;

        if (!conversationsMap.has(otherUserId)) {
          conversationsMap.set(otherUserId, {
            id: otherUserId.toString(), // Utiliser l'ID de l'autre utilisateur comme ID de conversation
            otherUserId,
            lastMessage: message.content,
            lastMessageDate: message.createdAt,
            unreadCount:
              message.read === false && message.receiverId === userId ? 1 : 0,
          });
        } else {
          // Mettre à jour avec le message le plus récent
          const existing = conversationsMap.get(otherUserId);
          if (
            new Date(message.createdAt) > new Date(existing.lastMessageDate)
          ) {
            existing.lastMessage = message.content;
            existing.lastMessageDate = message.createdAt;
          }
          if (message.read === false && message.receiverId === userId) {
            existing.unreadCount += 1;
          }
        }
      }

      // Récupérer les informations des utilisateurs pour les conversations
      const conversations = Array.from(conversationsMap.values());
      for (const conversation of conversations) {
        try {
          const otherUser = await db
            .select({ username: users.username })
            .from(users)
            .where(eq(users.id, conversation.otherUserId))
            .limit(1);

          if (otherUser.length > 0) {
            conversation.participant = {
              username: otherUser[0].username,
            };
          }
        } catch (error) {
          console.error('Error fetching user info:', error);
          conversation.participant = {
            username: 'Unknown',
          };
        }
      }

      return conversations;
    } catch (error) {
      console.error('Error in getConversations:', error);
      // En cas d'erreur, retourner un tableau vide
      return [];
    }
  }

  async getMessages(conversationId: number) {
    try {
      // Pour l'instant, conversationId est un userId simple
      // Dans une vraie implémentation, il faudrait parser l'ID de conversation
      const messagesList = await db
        .select({
          id: messages.id,
          content: messages.content,
          createdAt: messages.createdAt,
          senderId: messages.senderId,
          read: messages.read,
          senderUsername: users.username,
        })
        .from(messages)
        .leftJoin(users, eq(messages.senderId, users.id))
        .where(
          or(
            eq(messages.senderId, conversationId),
            eq(messages.receiverId, conversationId),
          ),
        )
        .orderBy(messages.createdAt);

      return messagesList.map((msg) => ({
        id: msg.id.toString(),
        content: msg.content,
        createdAt: msg.createdAt.toISOString(),
        isFromMe: msg.senderId === conversationId,
        author: {
          username: msg.senderUsername || 'Unknown',
        },
      }));
    } catch (error) {
      console.error('Error in getMessages:', error);
      return [];
    }
  }

  async sendMessage(senderId: number, receiverId: number, content: string) {
    try {
      const [newMessage] = await db
        .insert(messages)
        .values({
          senderId,
          receiverId,
          content,
          read: false,
        })
        .returning();

      return newMessage;
    } catch (error) {
      console.error('Error in sendMessage:', error);
      throw error;
    }
  }

  async markAsRead(messageId: number) {
    try {
      const [updatedMessage] = await db
        .update(messages)
        .set({ read: true })
        .where(eq(messages.id, messageId))
        .returning();

      return updatedMessage;
    } catch (error) {
      console.error('Error in markAsRead:', error);
      throw error;
    }
  }
}
