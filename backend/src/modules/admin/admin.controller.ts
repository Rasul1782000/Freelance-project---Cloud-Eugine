import { Request, Response, NextFunction } from "express";
import { prisma } from "../../config/prisma.js";
import { NotFoundError } from "../../shared/errors.js";

export const getPendingExperts = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const experts = await prisma.trainerVerification.findMany({
      where: { status: "PENDING" },
      include: {
        trainer: {
          include: {
            user: { select: { id: true, name: true, email: true, createdAt: true } },
          },
        },
      },
      orderBy: { submittedAt: "asc" },
    });
    res.json({ success: true, data: experts });
  } catch (error) {
    next(error);
  }
};

export const verifyExpert = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, reason } = req.body;
    const trainerId = Number(req.params.id);

    const verification = await prisma.trainerVerification.findUnique({
      where: { trainerId },
    });
    if (!verification) throw new NotFoundError("Trainer verification");

    if (status === "APPROVED") {
      await prisma.trainerProfile.update({
        where: { id: trainerId },
        data: { totalSessions: 0 },
      });
    }

    const updated = await prisma.trainerVerification.update({
      where: { trainerId },
      data: {
        status,
        reviewNote: reason,
        reviewedBy: req.user!.userId,
        reviewedAt: new Date(),
      },
    });

    if (status === "APPROVED") {
      const profile = await prisma.trainerProfile.findUnique({
        where: { id: trainerId },
        select: { userId: true },
      });
      if (profile) {
        await prisma.user.update({
          where: { id: profile.userId },
          data: { role: "EXPERT" },
        });
      }
    }

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const where: any = {};
    if (role) where.role = role;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          isVerified: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      success: true,
      data: users,
      pagination: { total, page: Number(page), limit: Number(limit) },
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.update({
      where: { id: Number(req.params.id) },
      data: { role: req.body.role },
      select: { id: true, email: true, name: true, role: true },
    });
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const toggleUserActive = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: Number(req.params.id) } });
    if (!user) throw new NotFoundError("User");

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { isActive: !user.isActive },
      select: { id: true, email: true, name: true, isActive: true },
    });
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

export const getAnalytics = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [
      totalUsers,
      totalExperts,
      totalSessions,
      completedSessions,
      totalRevenue,
      monthlyStats,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.trainerProfile.count({
        where: { verification: { status: "APPROVED" } },
      }),
      prisma.trainingSession.count(),
      prisma.trainingSession.count({ where: { status: "COMPLETED" } }),
      prisma.payment.aggregate({
        where: { status: "CAPTURED" },
        _sum: { amount: true },
      }),
      prisma.trainingSession.groupBy({
        by: ["createdAt"],
        _count: true,
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
    ]);

    const revenueByMonth = monthlyStats.map((s) => ({
      date: s.createdAt.toISOString().slice(0, 7),
      count: s._count,
    }));

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalExperts,
          totalSessions,
          completedSessions,
          totalRevenue: totalRevenue._sum.amount || 0,
          completionRate: totalSessions > 0
            ? Math.round((completedSessions / totalSessions) * 100)
            : 0,
        },
        revenueByMonth,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getCommissions = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const commissions = await prisma.platformCommission.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: commissions });
  } catch (error) {
    next(error);
  }
};

export const createCommission = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const commission = await prisma.platformCommission.create({
      data: req.body,
    });
    res.status(201).json({ success: true, data: commission });
  } catch (error) {
    next(error);
  }
};

export const updateCommission = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const commission = await prisma.platformCommission.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    res.json({ success: true, data: commission });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await prisma.fitnessCategory.findMany({
      include: { children: true },
      orderBy: { sortOrder: "asc" },
    });
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const category = await prisma.fitnessCategory.create({
      data: {
        name: req.body.name,
        slug: req.body.slug,
        description: req.body.description,
        icon: req.body.icon,
        sortOrder: req.body.sortOrder || 0,
        parentId: req.body.parentId || null,
      },
    });
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const category = await prisma.fitnessCategory.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.fitnessCategory.delete({
      where: { id: Number(req.params.id) },
    });
    res.json({ success: true, message: "Category deleted" });
  } catch (error) {
    next(error);
  }
};
