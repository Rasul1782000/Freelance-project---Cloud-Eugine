import { prisma } from "../../config/prisma.js";
import { AppError, NotFoundError, ForbiddenError } from "../../shared/errors.js";

export const searchTrainers = async (query: any) => {
  const {
    q, specialization, minRating, maxRate,
    sortBy = "rating", page = 1, limit = 20,
  } = query;

  const skip = (Number(page) - 1) * Number(limit);
  const where: any = {};

  if (q) {
    where.OR = [
      { user: { name: { contains: q } } },
      { bio: { contains: q } },
      { specializations: { contains: q } },
    ];
  }

  if (specialization) {
    where.specializations = { contains: specialization };
  }

  if (minRating) {
    where.rating = { gte: Number(minRating) };
  }

  if (maxRate) {
    where.hourlyRate = { lte: Number(maxRate) };
  }

  const orderBy: any =
    sortBy === "rating" ? { rating: "desc" } :
    sortBy === "sessions" ? { totalSessions: "desc" } :
    sortBy === "rate" ? { hourlyRate: "asc" } :
    { rating: "desc" };

  const [trainers, total] = await Promise.all([
    prisma.trainerProfile.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        _count: { select: { programs: true, trainingSessions: true } },
      },
      orderBy,
      skip,
      take: Number(limit),
    }),
    prisma.trainerProfile.count({ where }),
  ]);

  return {
    data: trainers.map((t) => ({
      id: t.user.id,
      trainerProfileId: t.id,
      name: t.user.name,
      avatar: t.user.avatar,
      bio: t.bio,
      rating: t.rating,
      totalSessions: t.totalSessions,
      totalReviews: t.totalReviews,
      totalClients: t.totalClients,
      hourlyRate: t.hourlyRate,
      location: t.location,
      specializations: JSON.parse(t.specializations || "[]"),
      certifications: JSON.parse(t.certifications || "[]"),
      languages: JSON.parse(t.languages || "[]"),
      programCount: t._count.programs,
      coverImage: t.coverImage,
    })),
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

export const getTrainerProfile = async (trainerId: number) => {
  const trainer = await prisma.trainerProfile.findUnique({
    where: { id: trainerId },
    include: {
      user: { select: { id: true, name: true, avatar: true, bio: true } },
      weeklyAvailability: {
        where: { isActive: true },
        orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
      },
      programs: {
        where: { isActive: true },
        include: {
          _count: { select: { enrollments: true } },
        },
      },
    },
  });

  if (!trainer) throw new NotFoundError("Trainer");

  return {
    ...trainer,
    specializations: JSON.parse(trainer.specializations || "[]"),
    certifications: JSON.parse(trainer.certifications || "[]"),
    languages: JSON.parse(trainer.languages || "[]"),
  };
};

export const getAvailableSlots = async (trainerId: number, date: string, timezone: string) => {
  const trainer = await prisma.trainerProfile.findUnique({
    where: { id: trainerId },
    include: {
      weeklyAvailability: { where: { isActive: true } },
      customAvailability: { where: { date, isBooked: false } },
    },
  });

  if (!trainer) throw new NotFoundError("Trainer");

  const targetDate = new Date(date);
  const dayOfWeek = targetDate.getDay();

  const weeklySlots = trainer.weeklyAvailability.filter(
    (w) => w.dayOfWeek === dayOfWeek
  );

  const slots = [
    ...weeklySlots.map((w) => ({
      date,
      startTime: w.startTime,
      endTime: w.endTime,
      type: "weekly" as const,
    })),
    ...trainer.customAvailability.map((c) => ({
      date: c.date,
      startTime: c.startTime,
      endTime: c.endTime,
      type: "custom" as const,
    })),
  ].sort((a, b) => a.startTime.localeCompare(b.startTime));

  const bookedSlots = await prisma.trainingSession.findMany({
    where: {
      trainerId,
      scheduledAt: {
        gte: new Date(`${date}T00:00:00Z`),
        lt: new Date(`${date}T23:59:59Z`),
      },
      status: { in: ["SCHEDULED", "IN_PROGRESS"] },
    },
    select: { scheduledAt: true },
  });

  const bookedTimes = bookedSlots.map((b) => {
    const d = new Date(b.scheduledAt!);
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  });

  const availableSlots = slots.filter((s) => !bookedTimes.includes(s.startTime));

  return { slots: availableSlots, timezone };
};

export const updateTrainerProfile = async (userId: number, data: any) => {
  const profile = await prisma.trainerProfile.findUnique({ where: { userId } });
  if (!profile) throw new NotFoundError("Trainer profile");

  const updated = await prisma.trainerProfile.update({
    where: { userId },
    data: {
      bio: data.bio,
      yearsOfExperience: data.yearsOfExperience,
      location: data.location,
      website: data.website,
      hourlyRate: data.hourlyRate,
      coverImage: data.coverImage,
      trainingStyle: data.trainingStyle,
      languages: data.languages ? JSON.stringify(data.languages) : undefined,
      specializations: data.specializations ? JSON.stringify(data.specializations) : undefined,
      certifications: data.certifications ? JSON.stringify(data.certifications) : undefined,
    },
  });

  return updated;
};

export const getMyAvailability = async (userId: number) => {
  const profile = await prisma.trainerProfile.findUnique({ where: { userId } });
  if (!profile) throw new NotFoundError("Trainer profile");

  const slots = await prisma.weeklyAvailability.findMany({
    where: { trainerId: profile.id },
    orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
  });

  const grouped: Record<string, { enabled: boolean; slots: string[] }> = {};
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  days.forEach((day, index) => {
    const daySlots = slots.filter((s) => s.dayOfWeek === index);
    const hours = daySlots.filter((s) => s.isActive).map((s) => s.startTime).sort();
    grouped[day] = {
      enabled: daySlots.some((s) => s.isActive),
      slots: hours.length > 0 ? hours : ["09:00"],
    };
  });

  return grouped;
};

export const setWeeklyAvailability = async (
  userId: number,
  slots: { dayOfWeek: number; startTime: string; endTime: string }[]
) => {
  const profile = await prisma.trainerProfile.findUnique({ where: { userId } });
  if (!profile) throw new NotFoundError("Trainer profile");

  await prisma.weeklyAvailability.deleteMany({ where: { trainerId: profile.id } });

  for (const slot of slots) {
    await prisma.weeklyAvailability.create({
      data: {
        trainerId: profile.id,
        dayOfWeek: slot.dayOfWeek,
        startTime: slot.startTime,
        endTime: slot.endTime,
      },
    });
  }

  return { message: "Weekly availability updated", count: slots.length };
};

export const setCustomAvailability = async (
  userId: number,
  slots: { date: string; startTime: string; endTime: string }[]
) => {
  const profile = await prisma.trainerProfile.findUnique({ where: { userId } });
  if (!profile) throw new NotFoundError("Trainer profile");

  for (const slot of slots) {
    await prisma.customAvailability.upsert({
      where: {
        trainerId_date_startTime_endTime: {
          trainerId: profile.id,
          date: slot.date,
          startTime: slot.startTime,
          endTime: slot.endTime,
        },
      },
      update: { isBooked: false },
      create: {
        trainerId: profile.id,
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
      },
    });
  }

  return { message: "Custom availability updated", count: slots.length };
};

export const getDashboard = async (userId: number) => {
  const profile = await prisma.trainerProfile.findUnique({
    where: { userId },
    include: {
      _count: { select: { trainingSessions: true, programs: true, clients: true } },
    },
  });
  if (!profile) throw new NotFoundError("Trainer profile");

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todaySessions = await prisma.trainingSession.findMany({
    where: {
      trainerId: profile.id,
      scheduledAt: { gte: today, lt: tomorrow },
    },
    include: {
      client: { select: { name: true, avatar: true } },
    },
    orderBy: { scheduledAt: "asc" },
  });

  const monthlyRevenue = await prisma.payment.aggregate({
    where: {
      session: { trainerId: profile.id },
      status: "COMPLETED",
      paidAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
    },
    _sum: { netAmount: true },
  });

  return {
    stats: {
      totalSessions: profile._count.trainingSessions,
      totalPrograms: profile._count.programs,
      totalClients: profile._count.clients,
      rating: profile.rating,
      totalReviews: profile.totalReviews,
      monthlyRevenue: monthlyRevenue._sum.netAmount || 0,
    },
    todaySessions,
  };
};

export const getEarnings = async (userId: number) => {
  const profile = await prisma.trainerProfile.findUnique({ where: { userId } });
  if (!profile) throw new NotFoundError("Trainer profile");

  const [completedSessions, payouts, pendingSessions] = await Promise.all([
    prisma.payment.aggregate({
      where: { session: { trainerId: profile.id }, status: "COMPLETED" },
      _sum: { netAmount: true },
    }),
    prisma.payout.aggregate({
      where: { trainerId: profile.id, status: "PAID" },
      _sum: { amount: true },
    }),
    prisma.payment.aggregate({
      where: {
        session: { trainerId: profile.id },
        status: { in: ["PENDING", "PROCESSING"] },
      },
      _sum: { netAmount: true },
    }),
  ]);

  const transactions = await prisma.trainingSession.findMany({
    where: { trainerId: profile.id },
    include: {
      client: { select: { name: true } },
      payment: true,
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return {
    totalEarnings: completedSessions._sum.netAmount || 0,
    pendingEarnings: pendingSessions._sum.netAmount || 0,
    totalPaidOut: payouts._sum.amount || 0,
    transactions: transactions.map((t) => ({
      id: t.id,
      client: t.client.name,
      type: t.type,
      amount: t.price,
      status: t.status,
      date: t.createdAt,
    })),
  };
};

export const withdrawEarnings = async (userId: number, amount: number) => {
  const profile = await prisma.trainerProfile.findUnique({ where: { userId } });
  if (!profile) throw new NotFoundError("Trainer profile");

  const completedPayments = await prisma.payment.aggregate({
    where: { session: { trainerId: profile.id }, status: "COMPLETED" },
    _sum: { netAmount: true },
  });

  const paidPayouts = await prisma.payout.aggregate({
    where: { trainerId: profile.id, status: "PAID" },
    _sum: { amount: true },
  });

  const available = (completedPayments._sum.netAmount || 0) - (paidPayouts._sum.amount || 0);

  if (amount > available) {
    throw new AppError(`Insufficient balance. Available: ${available}, Requested: ${amount}`, 400);
  }

  const payout = await prisma.payout.create({
    data: { trainerId: profile.id, amount, status: "PENDING" },
  });

  return payout;
};