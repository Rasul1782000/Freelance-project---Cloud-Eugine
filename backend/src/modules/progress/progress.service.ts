import { prisma } from "../../config/prisma.js";
import { NotFoundError } from "../../shared/errors.js";

export const getWorkoutHistory = async (userId: number, query: any) => {
  const { page = 1, limit = 20, programId } = query;
  const skip = (Number(page) - 1) * Number(limit);

  const where: any = { userId };
  if (programId) where.programId = Number(programId);

  const [workouts, total] = await Promise.all([
    prisma.completedWorkout.findMany({
      where,
      include: {
        program: { select: { id: true, name: true } },
        session: { select: { id: true } },
        _count: { select: { exercises: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: Number(limit),
    }),
    prisma.completedWorkout.count({ where }),
  ]);

  return {
    data: workouts,
    pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) },
  };
};

export const getWorkoutDetail = async (userId: number, workoutId: number) => {
  const workout = await prisma.completedWorkout.findFirst({
    where: { id: workoutId, userId },
    include: {
      program: { select: { id: true, name: true } },
      session: { select: { id: true } },
      exercises: {
        orderBy: { order: "asc" },
        include: { exercise: true },
      },
    },
  });

  if (!workout) throw new NotFoundError("Workout");
  return workout;
};

export const saveMeasurement = async (userId: number, data: any) => {
  const measurement = await prisma.bodyMeasurement.create({
    data: {
      userId,
      weight: data.weight,
      bodyFat: data.bodyFat,
      chest: data.chest,
      waist: data.waist,
      hips: data.hips,
      bicep: data.bicep ?? data.biceps,
      thigh: data.thigh ?? data.thighs,
      neck: data.neck,
      notes: data.notes,
    },
  });

  return measurement;
};

export const getMeasurements = async (userId: number, query: any) => {
  const { limit = 20 } = query;

  const measurements = await prisma.bodyMeasurement.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: Number(limit),
  });

  return measurements;
};

export const getPersonalRecords = async (userId: number) => {
  const workouts = await prisma.completedWorkout.findMany({
    where: { userId },
    include: {
      exercises: {
        include: { exercise: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const records: Record<string, any> = {};

  for (const workout of workouts) {
    for (const ex of workout.exercises) {
      if (!ex.isPR) continue;
      const key = ex.exerciseId;
      if (!records[key] || ex.totalVolume > records[key].totalVolume) {
        records[key] = {
          exercise: ex.exercise,
          totalVolume: ex.totalVolume,
          setsCompleted: ex.setsCompleted,
          date: workout.createdAt,
        };
      }
    }
  }

  return Object.values(records);
};

export const getVolumeOverTime = async (userId: number, query: any) => {
  const { days = 30 } = query;

  const since = new Date();
  since.setDate(since.getDate() - Number(days));

  const workouts = await prisma.completedWorkout.findMany({
    where: { userId, createdAt: { gte: since } },
    include: {
      exercises: true,
    },
    orderBy: { createdAt: "asc" },
  });

  const volumeByDate: Record<string, number> = {};
  for (const w of workouts) {
    const date = w.createdAt.toISOString().split("T")[0];
    const volume = w.exercises.reduce((sum, ex) => sum + (ex.totalVolume || 0), 0);
    volumeByDate[date] = (volumeByDate[date] || 0) + volume;
  }

  return Object.entries(volumeByDate).map(([date, volume]) => ({ date, volume }));
};