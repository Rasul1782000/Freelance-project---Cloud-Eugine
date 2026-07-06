import { prisma } from "../../config/prisma.js";
import { NotFoundError, ForbiddenError } from "../../shared/errors.js";

export const getConversations = async (userId: number) => {
  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [
        { seekerId: userId },
        { consultation: { expert: { userId } } },
      ],
    },
    include: {
      seeker: { select: { id: true, name: true, avatar: true } },
      consultation: {
        select: {
          expert: {
            select: {
              id: true,
              user: { select: { id: true, name: true, avatar: true } },
            },
          },
        },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return conversations.map((c) => ({
    id: c.id,
    consultationId: c.consultationId,
    otherUser:
      c.seekerId === userId
        ? c.consultation?.expert?.user || { id: 0, name: "Expert", avatar: null }
        : c.seeker,
    lastMessage: c.messages[0] || null,
    createdAt: c.createdAt,
  }));
};

export const getMessages = async (conversationId: number, userId: number) => {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      consultation: {
        select: {
          expert: { select: { userId: true } },
        },
      },
    },
  });

  if (!conversation) throw new NotFoundError("Conversation");

  const isSeeker = conversation.seekerId === userId;
  const isExpert = conversation.consultation?.expert.userId === userId;
  if (!isSeeker && !isExpert) {
    throw new ForbiddenError("Not authorized");
  }

  const messages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "desc" },
  });

  return messages.map((m) => ({
    ...m,
    senderId: m.senderId === userId ? -1 : m.senderId,
  }));
};

export const sendMessage = async (
  conversationId: number,
  userId: number,
  content: string
) => {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      consultation: {
        select: {
          expert: { select: { userId: true } },
        },
      },
    },
  });

  if (!conversation) throw new NotFoundError("Conversation");

  const isSeeker = conversation.seekerId === userId;
  const isExpert = conversation.consultation?.expert.userId === userId;
  if (!isSeeker && !isExpert) {
    throw new ForbiddenError("Not authorized");
  }

  const message = await prisma.message.create({
    data: {
      conversationId,
      senderId: userId,
      content,
      type: "TEXT",
    },
  });

  await prisma.conversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  });

  const otherUserId = isSeeker
    ? conversation.consultation?.expert.userId
    : conversation.seekerId;

  if (otherUserId) {
    await prisma.notification.create({
      data: {
        userId: otherUserId,
        type: "NEW_MESSAGE",
        title: "New Message",
        body: content,
        data: JSON.stringify({ conversationId }),
      },
    });
  }

  return { ...message, senderId: -1 };
};
