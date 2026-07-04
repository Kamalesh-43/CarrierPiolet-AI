import { PrismaClient } from '@prisma/client';
import { buildUserContext } from '../utils/contextBuilder';
import { generateChatResponse } from '../utils/chatPrompt';

const prisma = new PrismaClient();

export const chatService = {
  async sendMessage(userId: string, message: string, sessionId?: string) {
    let session;
    
    if (sessionId) {
      session = await prisma.chatSession.findUnique({
        where: { id: sessionId, userId }
      });
      if (!session) throw new Error('Session not found');
    } else {
      // Create new session
      const title = message.length > 30 ? message.substring(0, 30) + '...' : message;
      session = await prisma.chatSession.create({
        data: { userId, title }
      });
    }

    // Save user message
    const userMessage = await prisma.chatMessage.create({
      data: {
        sessionId: session.id,
        sender: 'USER',
        message
      }
    });

    // Get conversation history (excluding the one just added for the prompt context)
    const history = await prisma.chatMessage.findMany({
      where: { sessionId: session.id, id: { not: userMessage.id } },
      orderBy: { timestamp: 'asc' }
    });

    // Build context and call AI
    const userContext = await buildUserContext(userId);
    const aiResponseText = await generateChatResponse(message, history, userContext);

    // Save AI response
    const aiMessage = await prisma.chatMessage.create({
      data: {
        sessionId: session.id,
        sender: 'AI',
        message: aiResponseText
      }
    });

    return {
      session,
      userMessage,
      aiMessage
    };
  },

  async getHistory(userId: string) {
    return await prisma.chatSession.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        messages: {
          orderBy: { timestamp: 'asc' }
        }
      }
    });
  },

  async getSession(userId: string, sessionId: string) {
    return await prisma.chatSession.findUnique({
      where: { id: sessionId, userId },
      include: {
        messages: {
          orderBy: { timestamp: 'asc' }
        }
      }
    });
  },

  async deleteHistory(userId: string) {
    return await prisma.chatSession.deleteMany({
      where: { userId }
    });
  }
};
