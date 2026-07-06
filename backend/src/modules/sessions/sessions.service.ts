import { prisma } from "../../config/prisma.js";
import { AppError, NotFoundError, ForbiddenError } from "../../shared/errors.js";

export const getMySessions = async (userId: number, role: string, query: any) => {
  const { status, type, page = 1, limit = 20 } = query;
  const skip = (Number(page) - 1) * Number(limit);

  const where: any = {};
  if (role === "CLIENT") {
    where.clientId = userId;
  } else {
    const trainer = await prisma.trainerProfile.findUnique({ where: { userId } });
    if (trainer) where.trainerId = trainer.id;
  }

  if (status) where.status = status;
  if (type) where.type = type;

  const [sessions, total] = await Promise.all([
    prisma.trainingSession.findMany({
      where,
      include: {
        client: { select: { id: true, name: true, avatar: true } },
        trainer: {
          include: {
            user: { select: { id: true, name: true, avatar: true } },
          },
        },
        program: { select: { id: true, name: true } },
      },
      orderBy: { scheduledAt: "desc" },
      skip,
      take: Number(limit),
    }),
    prisma.trainingSession.count({ where }),
  ]);

  return {
    data: sessions,
    pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) },
  };
};

export const getSessionDetail = async (sessionId: number) => {
  const session = await prisma.trainingSession.findUnique({
    where: { id: sessionId },
    include: {
      client: { select: { id: true, name: true, avatar: true } },
      trainer: {
        include: {
          user: { select: { id: true, name: true, avatar: true } },
        },
      },
      program: { select: { id: true, name: true } },
      review: true,
      payment: true,
      workout: {
        include: {
          exercises: {
            include: { exercise: true },
          },
        },
      },
    },
  });

  if (!session) throw new NotFoundError("Session");
  return session;
};

export const createSession = async (userId: number, data: any) => {
  const trainer = await prisma.trainerProfile.findUnique({ where: { id: data.trainerId } });
  if (!trainer) throw new NotFoundError("Trainer");

  const session = await prisma.trainingSession.create({
    data: {
      clientId: userId,
      trainerId: data.trainerId,
      programId: data.programId,
      type: data.type || "PERSONAL",
      status: "SCHEDULED",
      scheduledAt: new Date(data.scheduledAt),
      duration: data.duration || 60,
      price: data.price || trainer.hourlyRate,
      message: data.message,
    },
    include: {
      client: { select: { name: true } },
      trainer: { include: { user: { select: { name: true } } } },
    },
  });

  return session;
};

export const updateSession = async (userId: number, sessionId: number, data: any) => {
  const session = await prisma.trainingSession.findUnique({ where: { id: sessionId } });
  if (!session) throw new NotFoundError("Session");

  if (session.clientId !== userId) {
    const trainer = await prisma.trainerProfile.findUnique({ where: { userId } });
    if (!trainer || session.trainerId !== trainer.id) {
      throw new ForbiddenError("Not authorized to update this session");
    }
  }

  const updated = await prisma.trainingSession.update({
    where: { id: sessionId },
    data: {
      notes: data.notes,
      clientNotes: data.clientNotes,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : undefined,
    },
  });

  return updated;
};

export const completeSession = async (sessionId: number, data: any) => {
  const session = await prisma.trainingSession.update({
    where: { id: sessionId },
    data: {
      status: "COMPLETED",
      completedAt: new Date(),
      notes: data.notes,
      clientNotes: data.clientNotes,
    },
  });

  await prisma.trainerProfile.update({
    where: { id: session.trainerId },
    data: { totalSessions: { increment: 1 } },
  });

  if (data.workout) {
    await prisma.completedWorkout.create({
      data: {
        userId: session.clientId,
        sessionId: session.id,
        programId: session.programId,
        duration: data.workout.duration || session.duration,
        rpe: data.workout.rpe,
        notes: data.workout.notes,
        exercises: {
          create: (data.workout.exercises || []).map((ex: any, i: number) => ({
            exerciseId: ex.exerciseId,
            order: i + 1,
            setsCompleted: JSON.stringify(ex.setsCompleted || []),
            totalVolume: ex.totalVolume || 0,
            isPR: ex.isPR || false,
            notes: ex.notes,
          })),
        },
      },
    });
  }

  return session;
};

export const cancelSession = async (userId: number, sessionId: number, reason?: string) => {
  const session = await prisma.trainingSession.findUnique({ where: { id: sessionId } });
  if (!session) throw new NotFoundError("Session");

  if (session.clientId !== userId) {
    const trainer = await prisma.trainerProfile.findUnique({ where: { userId } });
    if (!trainer || session.trainerId !== trainer.id) {
      throw new ForbiddenError("Not authorized to cancel this session");
    }
  }

  await prisma.trainingSession.update({
    where: { id: sessionId },
    data: { status: "CANCELLED", cancelReason: reason },
  });
};