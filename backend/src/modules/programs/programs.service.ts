import { prisma } from "../../config/prisma.js";
import { AppError, NotFoundError, ForbiddenError } from "../../shared/errors.js";

export const searchPrograms = async (query: any) => {
  const {
    q, goal, level, minPrice, maxPrice,
    sortBy = "rating", page = 1, limit = 20,
  } = query;

  const skip = (Number(page) - 1) * Number(limit);
  const where: any = { isActive: true };

  if (q) {
    where.OR = [
      { name: { contains: q } },
      { description: { contains: q } },
      { trainer: { user: { name: { contains: q } } } },
    ];
  }

  if (goal) where.goal = goal;
  if (level) where.level = level;
  if (minPrice) where.price = { gte: Number(minPrice) };
  if (maxPrice) where.price = { ...where.price, lte: Number(maxPrice) };
  if (minPrice && maxPrice) where.price = { gte: Number(minPrice), lte: Number(maxPrice) };

  const orderBy: any =
    sortBy === "rating" ? { id: "desc" } :
    sortBy === "price" ? { price: "asc" } :
    sortBy === "duration" ? { durationWeeks: "asc" } :
    { id: "desc" };

  const [programs, total] = await Promise.all([
    prisma.trainingProgram.findMany({
      where,
      include: {
        trainer: {
          include: {
            user: { select: { id: true, name: true, avatar: true } },
          },
        },
        _count: { select: { enrollments: true } },
      },
      orderBy,
      skip,
      take: Number(limit),
    }),
    prisma.trainingProgram.count({ where }),
  ]);

  return {
    data: programs.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      goal: p.goal,
      level: p.level,
      durationWeeks: p.durationWeeks,
      sessionsPerWeek: p.sessionsPerWeek,
      price: p.price,
      thumbnail: p.thumbnail,
      trainer: {
        id: p.trainer.user.id,
        name: p.trainer.user.name,
        avatar: p.trainer.user.avatar,
      },
      enrolledCount: p._count.enrollments,
      createdAt: p.createdAt,
    })),
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

export const getProgramDetail = async (programId: number) => {
  const program = await prisma.trainingProgram.findUnique({
    where: { id: programId },
    include: {
      trainer: {
        include: {
          user: { select: { id: true, name: true, avatar: true } },
        },
      },
      weeks: {
        orderBy: { weekNumber: "asc" },
        include: {
          days: {
            orderBy: { dayNumber: "asc" },
            include: {
              exercises: {
                orderBy: { order: "asc" },
                include: {
                  exercise: true,
                },
              },
            },
          },
        },
      },
      _count: { select: { enrollments: true } },
    },
  });

  if (!program) throw new NotFoundError("Program");
  return program;
};

export const createProgram = async (userId: number, data: any) => {
  const trainer = await prisma.trainerProfile.findUnique({ where: { userId } });
  if (!trainer) throw new ForbiddenError("Only trainers can create programs");

  const program = await prisma.trainingProgram.create({
    data: {
      trainerId: trainer.id,
      name: data.name,
      description: data.description,
      goal: data.goal || "STRENGTH",
      level: data.level || "INTERMEDIATE",
      durationWeeks: data.durationWeeks || 8,
      sessionsPerWeek: data.sessionsPerWeek || 4,
      price: data.price || 0,
      thumbnail: data.thumbnail,
      weeks: {
        create: (data.weeks || []).map((week: any, wi: number) => ({
          weekNumber: wi + 1,
          focus: week.focus,
          days: {
            create: (week.days || []).map((day: any, di: number) => ({
              dayNumber: di + 1,
              name: day.name,
              exercises: {
                create: (day.exercises || []).map((ex: any, ei: number) => ({
                  exerciseId: ex.exerciseId,
                  order: ei + 1,
                  sets: ex.sets || 3,
                  reps: ex.reps || "8-12",
                  restSeconds: ex.restSeconds || 90,
                  rpe: ex.rpe,
                  notes: ex.notes,
                })),
              },
            })),
          },
        })),
      },
    },
    include: {
      weeks: {
        include: {
          days: {
            include: {
              exercises: {
                include: { exercise: true },
              },
            },
          },
        },
      },
    },
  });

  return program;
};

export const updateProgram = async (userId: number, programId: number, data: any) => {
  const program = await prisma.trainingProgram.findUnique({ where: { id: programId } });
  if (!program) throw new NotFoundError("Program");

  const trainer = await prisma.trainerProfile.findUnique({ where: { userId } });
  if (!trainer || program.trainerId !== trainer.id) {
    throw new ForbiddenError("Not authorized to update this program");
  }

  const updated = await prisma.trainingProgram.update({
    where: { id: programId },
    data: {
      name: data.name,
      description: data.description,
      goal: data.goal,
      level: data.level,
      durationWeeks: data.durationWeeks,
      sessionsPerWeek: data.sessionsPerWeek,
      price: data.price,
      thumbnail: data.thumbnail,
      isActive: data.isActive,
    },
  });

  return updated;
};

export const deleteProgram = async (userId: number, programId: number) => {
  const program = await prisma.trainingProgram.findUnique({ where: { id: programId } });
  if (!program) throw new NotFoundError("Program");

  const trainer = await prisma.trainerProfile.findUnique({ where: { userId } });
  if (!trainer || program.trainerId !== trainer.id) {
    throw new ForbiddenError("Not authorized to delete this program");
  }

  await prisma.trainingProgram.update({
    where: { id: programId },
    data: { isActive: false },
  });
};

export const enrollProgram = async (userId: number, programId: number) => {
  const program = await prisma.trainingProgram.findUnique({ where: { id: programId } });
  if (!program) throw new NotFoundError("Program");

  const existing = await prisma.programEnrollment.findUnique({
    where: { programId_userId: { programId, userId } },
  });

  if (existing) {
    throw new AppError("Already enrolled in this program", 409);
  }

  const enrollment = await prisma.programEnrollment.create({
    data: { programId, userId, status: "ACTIVE" },
  });

  return enrollment;
};

export const getMyEnrollments = async (userId: number) => {
  const enrollments = await prisma.programEnrollment.findMany({
    where: { userId },
    include: {
      program: {
        include: {
          trainer: {
            include: {
              user: { select: { name: true, avatar: true } },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return enrollments;
};