import { prisma } from "../../config/prisma.js";
import { AppError, NotFoundError, ForbiddenError } from "../../shared/errors.js";
import { DAY_ORDER } from "../../shared/enums.js";

export const searchExperts = async (query: any) => {
  const {
    q,
    category,
    minRating,
    maxPrice,
    sortBy = "rating",
    page = 1,
    limit = 20,
  } = query;

  const skip = (Number(page) - 1) * Number(limit);
  const where: any = {
    verification: { status: "APPROVED" },
  };

  if (q) {
    where.OR = [
      { user: { name: { contains: q } } },
      { bio: { contains: q } },
      { company: { contains: q } },
    ];
  }

  if (category) {
    where.categories = { contains: category };
  }

  if (minRating) {
    where.rating = { gte: Number(minRating) };
  }

  const orderBy: any =
    sortBy === "rating"
      ? { rating: "desc" }
      : sortBy === "responseTime"
        ? { responseTime: "asc" }
        : sortBy === "recent"
          ? { updatedAt: "desc" }
          : { rating: "desc" };

  const [experts, total] = await Promise.all([
    prisma.expertProfile.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, avatar: true },
        },
        verification: {
          select: { status: true },
        },
      },
      orderBy,
      skip,
      take: Number(limit),
    }),
    prisma.expertProfile.count({ where }),
  ]);

  return {
    data: experts.map((e) => ({
      id: e.user.id,
      expertProfileId: e.id,
      name: e.user.name,
      avatar: e.user.avatar,
      bio: e.bio,
      rating: e.rating,
      totalReviews: e.totalReviews,
      totalConsultations: e.totalConsultations,
      responseTime: e.responseTime,
      company: e.company,
      location: e.location,
      categories: JSON.parse(e.categories || "[]"),
      languages: JSON.parse(e.languages || "[]"),
      coverImage: e.coverImage,
    })),
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

export const getExpertProfile = async (expertId: number) => {
  const expert = await prisma.expertProfile.findUnique({
    where: { id: expertId },
    include: {
      user: {
        select: { id: true, name: true, avatar: true, bio: true },
      },
      verification: {
        select: { status: true },
      },
      weeklyAvailability: {
        where: { isActive: true },
        orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
      },
    },
  });

  if (!expert) throw new NotFoundError("Expert");

  return {
    ...expert,
    categories: JSON.parse(expert.categories || "[]"),
    languages: JSON.parse(expert.languages || "[]"),
    certifications: JSON.parse(expert.certifications || "[]"),
  };
};

export const getAvailableSlots = async (
  expertId: number,
  date: string,
  timezone: string
) => {
  const expert = await prisma.expertProfile.findUnique({
    where: { id: expertId },
    include: {
      weeklyAvailability: { where: { isActive: true } },
      customAvailability: { where: { date, isBooked: false } },
    },
  });

  if (!expert) throw new NotFoundError("Expert");

  const targetDate = new Date(date);
  const dayIndex = targetDate.getDay();

  const weeklySlots = expert.weeklyAvailability.filter(
    (w) => w.dayOfWeek === dayIndex
  );

  const customSlots = expert.customAvailability;

  const slots = [
    ...weeklySlots.map((w) => ({
      date,
      startTime: w.startTime,
      endTime: w.endTime,
      type: "weekly" as const,
    })),
    ...customSlots.map((c) => ({
      date: c.date,
      startTime: c.startTime,
      endTime: c.endTime,
      type: "custom" as const,
    })),
  ].sort((a, b) => a.startTime.localeCompare(b.startTime));

  const bookedSlots = await prisma.consultation.findMany({
    where: {
      expertId,
      scheduledAt: {
        gte: new Date(`${date}T00:00:00Z`),
        lt: new Date(`${date}T23:59:59Z`),
      },
      status: { in: ["PENDING", "ACCEPTED"] },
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

export const applyExpert = async (
  userId: number,
  data: {
    bio?: string;
    yearsOfExperience?: number;
    company?: string;
    location?: string;
    categoryIds?: number[];
    languages?: string[];
    website?: string;
    linkedIn?: string;
    certifications?: any[];
    idDocument?: string;
    credentialsFiles?: string[];
  }
) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new NotFoundError("User");

  const existing = await prisma.expertProfile.findUnique({ where: { userId } });
  if (existing) {
    throw new AppError("Expert profile already exists", 409);
  }

  const profile = await prisma.expertProfile.create({
    data: {
      userId,
      bio: data.bio,
      yearsOfExperience: data.yearsOfExperience || 0,
      company: data.company,
      location: data.location,
      languages: JSON.stringify(data.languages || []),
      website: data.website,
      linkedIn: data.linkedIn,
      certifications: JSON.stringify(data.certifications || []),
      categories: JSON.stringify(data.categoryIds || []),
    },
  });

  await prisma.expertVerification.create({
    data: {
      expertId: profile.id,
      idDocument: data.idDocument,
      credentials: JSON.stringify(data.credentialsFiles || []),
      status: "PENDING",
    },
  });

  return profile;
};

export const updateExpertProfile = async (userId: number, data: any) => {
  const profile = await prisma.expertProfile.findUnique({ where: { userId } });
  if (!profile) throw new NotFoundError("Expert profile");

  const updated = await prisma.expertProfile.update({
    where: { userId },
    data: {
      bio: data.bio,
      yearsOfExperience: data.yearsOfExperience,
      company: data.company,
      location: data.location,
      website: data.website,
      linkedIn: data.linkedIn,
      coverImage: data.coverImage,
      languages: data.languages ? JSON.stringify(data.languages) : undefined,
      categories: data.categories ? JSON.stringify(data.categories) : undefined,
    },
  });

  return updated;
};

export const getMyAvailability = async (userId: number) => {
  const profile = await prisma.expertProfile.findUnique({ where: { userId } });
  if (!profile) throw new NotFoundError("Expert profile");

  const slots = await prisma.weeklyAvailability.findMany({
    where: { expertId: profile.id },
    orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
  });

  const grouped: Record<string, { enabled: boolean; slots: string[] }> = {};
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  days.forEach((day) => {
    const dayUpper = day.toUpperCase() as keyof typeof DAY_ORDER;
    const dayIndex = DAY_ORDER[dayUpper];
    const daySlots = slots.filter((s) => s.dayOfWeek === dayIndex);

    const hours = daySlots
      .filter((s) => s.isActive)
      .map((s) => s.startTime)
      .sort();

    grouped[day] = {
      enabled: daySlots.some((s) => s.isActive),
      slots: hours.length > 0 ? hours : ["09:00"],
    };
  });

  return grouped;
};

export const setWeeklyAvailability = async (
  userId: number,
  slots: { dayOfWeek: string; startTime: string; endTime: string }[]
) => {
  const profile = await prisma.expertProfile.findUnique({ where: { userId } });
  if (!profile) throw new NotFoundError("Expert profile");

  await prisma.weeklyAvailability.deleteMany({ where: { expertId: profile.id } });

  for (const slot of slots) {
    const dayIndex = DAY_ORDER[slot.dayOfWeek as keyof typeof DAY_ORDER];
    await prisma.weeklyAvailability.create({
      data: {
        expertId: profile.id,
        dayOfWeek: dayIndex,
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
  const profile = await prisma.expertProfile.findUnique({ where: { userId } });
  if (!profile) throw new NotFoundError("Expert profile");

  for (const slot of slots) {
    await prisma.customAvailability.upsert({
      where: {
        expertId_date_startTime_endTime: {
          expertId: profile.id,
          date: slot.date,
          startTime: slot.startTime,
          endTime: slot.endTime,
        },
      },
      update: { isBooked: false },
      create: {
        expertId: profile.id,
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
      },
    });
  }

  return { message: "Custom availability updated", count: slots.length };
};

export const createPost = async (userId: number, data: { content: string; mediaUrl?: string }) => {
  const profile = await prisma.expertProfile.findUnique({ where: { userId } });
  if (!profile) throw new ForbiddenError("Only experts can create posts");

  const post = await prisma.post.create({
    data: {
      expertId: profile.id,
      content: data.content,
      mediaUrl: data.mediaUrl,
    },
  });

  return post;
};

export const getExpertPosts = async (expertProfileId: number) => {
  return prisma.post.findMany({
    where: { expertId: expertProfileId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
};

export const getEarnings = async (userId: number) => {
  const profile = await prisma.expertProfile.findUnique({ where: { userId } });
  if (!profile) throw new NotFoundError("Expert profile");

  const [completedConsultations, payouts, pendingPayments] = await Promise.all([
    prisma.consultation.aggregate({
      where: { expertId: profile.id, status: "COMPLETED" },
      _sum: { price: true },
    }),
    prisma.payout.aggregate({
      where: { expertId: profile.id, status: "PAID" },
      _sum: { amount: true },
    }),
    prisma.consultation.aggregate({
      where: {
        expertId: profile.id,
        status: { in: ["ACCEPTED", "PENDING"] },
      },
      _sum: { price: true },
    }),
  ]);

  const transactions = await prisma.consultation.findMany({
    where: { expertId: profile.id },
    include: {
      seeker: { select: { name: true } },
      payment: true,
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return {
    totalEarnings: completedConsultations._sum.price || 0,
    pendingEarnings: pendingPayments._sum.price || 0,
    totalPaidOut: payouts._sum.amount || 0,
    transactions: transactions.map((t) => ({
      id: t.id,
      seeker: t.seeker.name,
      type: t.type,
      amount: t.price,
      commission: t.commission,
      status: t.status,
      date: t.createdAt,
    })),
  };
};

export const withdrawEarnings = async (userId: number, amount: number) => {
  const profile = await prisma.expertProfile.findUnique({ where: { userId } });
  if (!profile) throw new NotFoundError("Expert profile");

  const completedConsultations = await prisma.consultation.aggregate({
    where: { expertId: profile.id, status: "COMPLETED" },
    _sum: { price: true },
  });

  const paidPayouts = await prisma.payout.aggregate({
    where: { expertId: profile.id, status: "PAID" },
    _sum: { amount: true },
  });

  const available = (completedConsultations._sum.price || 0) - (paidPayouts._sum.amount || 0);

  if (amount > available) {
    throw new AppError(
      `Insufficient balance. Available: ${available}, Requested: ${amount}`,
      400
    );
  }

  const payout = await prisma.payout.create({
    data: {
      expertId: profile.id,
      amount,
      status: "PENDING",
    },
  });

  return payout;
};

export const getDashboard = async (userId: number) => {
  const profile = await prisma.expertProfile.findUnique({
    where: { userId },
    include: {
      _count: {
        select: {
          consultations: true,
          posts: true,
        },
      },
    },
  });
  if (!profile) throw new NotFoundError("Expert profile");

  const recentConsultations = await prisma.consultation.findMany({
    where: { expertId: profile.id },
    include: {
      seeker: { select: { name: true, avatar: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return {
    stats: {
      totalConsultations: profile._count.consultations,
      totalPosts: profile._count.posts,
      rating: profile.rating,
      totalReviews: profile.totalReviews,
      responseTime: profile.responseTime,
    },
    recentConsultations,
  };
};
