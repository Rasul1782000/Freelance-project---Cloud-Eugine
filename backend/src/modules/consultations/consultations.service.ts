import { prisma } from "../../config/prisma.js";
import { AppError, NotFoundError, ForbiddenError } from "../../shared/errors.js";

export const createConsultation = async (
  userId: number,
  data: { expertId: number; type: string; scheduledAt?: string; message?: string }
) => {
  const expert = await prisma.expertProfile.findUnique({
    where: { id: data.expertId },
    include: { verification: true },
  });

  if (!expert || expert.verification?.status !== "APPROVED") {
    throw new AppError("Expert not available", 400);
  }

  let price = 0;
  if (data.type === "TEXT_AUDIO") {
    price = 50;
  } else if (data.type === "VIDEO_CALL") {
    price = 100;
  }

  const consultation = await prisma.consultation.create({
    data: {
      seekerId: userId,
      expertId: data.expertId,
      type: data.type,
      price,
      message: data.message,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
      status: "PENDING",
    },
    include: {
      seeker: { select: { id: true, name: true, avatar: true } },
      expert: {
        include: {
          user: { select: { id: true, name: true, avatar: true } },
        },
      },
    },
  });

  await prisma.conversation.upsert({
    where: {
      seekerId_expertId: {
        seekerId: userId,
        expertId: data.expertId,
      },
    },
    update: {},
    create: {
      user1Id: userId,
      user2Id: expert.userId,
      seekerId: userId,
      expertId: data.expertId,
      consultationId: consultation.id,
    },
  });

  // Create notification for expert
  await prisma.notification.create({
    data: {
      userId: expert.userId,
      type: "NEW_CONSULTATION",
      title: "New Consultation Request",
      body: `You have a new ${data.type} consultation request`,
      data: JSON.stringify({ consultationId: consultation.id }),
    },
  });

  return consultation;
};

export const getConsultations = async (
  userId: number,
  role: string,
  query: { status?: string; type?: string; page?: number; limit?: number }
) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 20;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (role === "SEEKER" || role === "BUYER") {
    where.seekerId = userId;
  } else {
    const profile = await prisma.expertProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundError("Expert profile");
    where.expertId = profile.id;
  }

  if (query.status) where.status = query.status;
  if (query.type) where.type = query.type;

  const [consultations, total] = await Promise.all([
    prisma.consultation.findMany({
      where,
      include: {
        seeker: { select: { id: true, name: true, avatar: true } },
        expert: {
          include: {
            user: { select: { id: true, name: true, avatar: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.consultation.count({ where }),
  ]);

  return {
    data: consultations,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

export const getConsultation = async (consultationId: number, userId: number) => {
  const consultation = await prisma.consultation.findUnique({
    where: { id: consultationId },
    include: {
      seeker: { select: { id: true, name: true, avatar: true } },
      expert: {
        include: {
          user: { select: { id: true, name: true, avatar: true } },
        },
      },
      review: true,
      payment: true,
    },
  });

  if (!consultation) throw new NotFoundError("Consultation");

  const expertProfile = await prisma.expertProfile.findUnique({
    where: { userId },
  });

  if (
    consultation.seekerId !== userId &&
    consultation.expertId !== expertProfile?.id &&
    userId !== consultation.expert?.userId
  ) {
    throw new ForbiddenError("Not authorized to view this consultation");
  }

  return consultation;
};

export const acceptConsultation = async (consultationId: number, userId: number) => {
  const consultation = await prisma.consultation.findUnique({
    where: { id: consultationId },
    include: { expert: true },
  });

  if (!consultation) throw new NotFoundError("Consultation");
  if (consultation.expert.userId !== userId) {
    throw new ForbiddenError("Only the expert can accept this consultation");
  }
  if (consultation.status !== "PENDING") {
    throw new AppError("Consultation is not in pending status", 400);
  }

  const updated = await prisma.consultation.update({
    where: { id: consultationId },
    data: { status: "ACCEPTED" },
    include: {
      seeker: { select: { id: true, name: true } },
      expert: { include: { user: { select: { name: true } } } },
    },
  });

  return updated;
};

export const declineConsultation = async (consultationId: number, userId: number) => {
  const consultation = await prisma.consultation.findUnique({
    where: { id: consultationId },
    include: { expert: true },
  });

  if (!consultation) throw new NotFoundError("Consultation");
  if (consultation.expert.userId !== userId) {
    throw new ForbiddenError("Only the expert can decline this consultation");
  }
  if (consultation.status !== "PENDING") {
    throw new AppError("Consultation is not in pending status", 400);
  }

  const updated = await prisma.consultation.update({
    where: { id: consultationId },
    data: { status: "DECLINED" },
  });

  return updated;
};

export const completeConsultation = async (consultationId: number, userId: number) => {
  const consultation = await prisma.consultation.findUnique({
    where: { id: consultationId },
    include: { expert: true },
  });

  if (!consultation) throw new NotFoundError("Consultation");
  if (consultation.expert.userId !== userId) {
    throw new ForbiddenError("Only the expert can complete this consultation");
  }
  if (consultation.status !== "ACCEPTED") {
    throw new AppError("Consultation must be accepted first", 400);
  }

  const updated = await prisma.consultation.update({
    where: { id: consultationId },
    data: {
      status: "COMPLETED",
      completedAt: new Date(),
    },
  });

  await prisma.expertProfile.update({
    where: { id: consultation.expertId },
    data: { totalConsultations: { increment: 1 } },
  });

  return updated;
};

export const cancelConsultation = async (
  consultationId: number,
  userId: number,
  reason?: string
) => {
  const consultation = await prisma.consultation.findUnique({
    where: { id: consultationId },
    include: { expert: true },
  });

  if (!consultation) throw new NotFoundError("Consultation");

  const expertProfile = await prisma.expertProfile.findUnique({
    where: { userId },
  });

  const isSeeker = consultation.seekerId === userId;
  const isExpert = consultation.expert?.userId === userId;

  if (!isSeeker && !isExpert) {
    throw new ForbiddenError("Not authorized to cancel this consultation");
  }

  if (consultation.status === "COMPLETED") {
    throw new AppError("Cannot cancel a completed consultation", 400);
  }

  const updated = await prisma.consultation.update({
    where: { id: consultationId },
    data: {
      status: "CANCELLED",
      cancelReason: reason,
    },
  });

  return updated;
};

export const rescheduleConsultation = async (
  consultationId: number,
  userId: number,
  newScheduledAt: string
) => {
  const consultation = await prisma.consultation.findUnique({
    where: { id: consultationId },
    include: { expert: true },
  });

  if (!consultation) throw new NotFoundError("Consultation");

  const expertProfile = await prisma.expertProfile.findUnique({
    where: { userId },
  });

  const isSeeker = consultation.seekerId === userId;
  const isExpert = consultation.expert?.userId === userId;

  if (!isSeeker && !isExpert) {
    throw new ForbiddenError("Not authorized to reschedule");
  }

  if (consultation.status !== "ACCEPTED" && consultation.status !== "PENDING") {
    throw new AppError("Cannot reschedule this consultation", 400);
  }

  const updated = await prisma.consultation.update({
    where: { id: consultationId },
    data: {
      scheduledAt: new Date(newScheduledAt),
      status: "PENDING",
    },
  });

  return updated;
};
