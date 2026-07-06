import { Request, Response, NextFunction } from "express";
import * as trainersService from "./trainers.service.js";
import { prisma } from "../../config/prisma.js";
import { NotFoundError } from "../../shared/errors.js";

export const searchTrainers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await trainersService.searchTrainers(req.query as any);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const getTrainerProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const trainer = await trainersService.getTrainerProfile(Number(req.params.id));
    res.json({ success: true, data: trainer });
  } catch (error) {
    next(error);
  }
};

export const getAvailableSlots = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const slots = await trainersService.getAvailableSlots(
      Number(req.params.id),
      req.query.date as string,
      (req.query.timezone as string) || "UTC"
    );
    res.json({ success: true, data: slots });
  } catch (error) {
    next(error);
  }
};

export const updateTrainerProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await trainersService.updateTrainerProfile(req.user!.userId, req.body);
    res.json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

export const getMyAvailability = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await trainersService.getMyAvailability(req.user!.userId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const setWeeklyAvailability = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await trainersService.setWeeklyAvailability(
      req.user!.userId,
      req.body.slots
    );
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const setCustomAvailability = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await trainersService.setCustomAvailability(
      req.user!.userId,
      req.body.slots
    );
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getDashboard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const dashboard = await trainersService.getDashboard(req.user!.userId);
    res.json({ success: true, data: dashboard });
  } catch (error) {
    next(error);
  }
};

export const getEarnings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const earnings = await trainersService.getEarnings(req.user!.userId);
    res.json({ success: true, data: earnings });
  } catch (error) {
    next(error);
  }
};

export const withdrawEarnings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await trainersService.withdrawEarnings(req.user!.userId, req.body.amount);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getTrainerReviews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { trainerId: Number(req.params.id) },
      include: {
        client: { select: { id: true, name: true, avatar: true } },
        session: { select: { type: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: reviews });
  } catch (error) {
    next(error);
  }
};

export const getTrainerPrograms = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const programs = await prisma.trainingProgram.findMany({
      where: { trainerId: Number(req.params.id), isActive: true },
      include: {
        _count: { select: { enrollments: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: programs });
  } catch (error) {
    next(error);
  }
};