import { prisma } from "../../config/prisma.js";
import { NotFoundError } from "../../shared/errors.js";

export const searchExercises = async (query: any) => {
  const { q, muscleGroup, equipment, difficulty, type, page = 1, limit = 50 } = query;
  const skip = (Number(page) - 1) * Number(limit);

  const where: any = {};
  if (q) where.name = { contains: q };
  if (muscleGroup) where.muscleGroup = muscleGroup;
  if (equipment) where.equipment = equipment;
  if (difficulty) where.difficulty = difficulty;
  if (type) where.type = type;

  const [exercises, total] = await Promise.all([
    prisma.exercise.findMany({
      where,
      orderBy: { name: "asc" },
      skip,
      take: Number(limit),
    }),
    prisma.exercise.count({ where }),
  ]);

  return {
    data: exercises,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

export const getExercise = async (exerciseId: number) => {
  const exercise = await prisma.exercise.findUnique({ where: { id: exerciseId } });
  if (!exercise) throw new NotFoundError("Exercise");
  return exercise;
};

export const getMuscleGroups = async () => {
  const groups = await prisma.exercise.findMany({
    select: { muscleGroup: true },
    distinct: ["muscleGroup"],
    orderBy: { muscleGroup: "asc" },
  });
  return groups.map((g) => g.muscleGroup);
};