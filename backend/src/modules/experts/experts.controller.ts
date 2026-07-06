import { Request, Response, NextFunction } from "express";
import * as expertsService from "./experts.service.js";
import { prisma } from "../../config/prisma.js";
import { NotFoundError } from "../../shared/errors.js";

export const searchExperts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await expertsService.searchExperts(req.query as any);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const getExpertProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const expert = await expertsService.getExpertProfile(Number(req.params.id));
    res.json({ success: true, data: expert });
  } catch (error) {
    next(error);
  }
};

export const getAvailableSlots = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const slots = await expertsService.getAvailableSlots(
      Number(req.params.id),
      req.query.date as string,
      (req.query.timezone as string) || "UTC"
    );
    res.json({ success: true, data: slots });
  } catch (error) {
    next(error);
  }
};

export const applyExpert = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const idDocument = files?.idDocument?.[0]?.filename;
    const credentialsFiles = files?.credentials?.map((f) => f.filename) || [];

    const result = await expertsService.applyExpert(req.user!.userId, {
      ...req.body,
      idDocument,
      credentialsFiles,
    });
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const updateExpertProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await expertsService.updateExpertProfile(req.user!.userId, req.body);
    res.json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

export const getMyAvailability = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await expertsService.getMyAvailability(req.user!.userId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const setWeeklyAvailability = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await expertsService.setWeeklyAvailability(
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
    const result = await expertsService.setCustomAvailability(
      req.user!.userId,
      req.body.slots
    );
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const createPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const post = await expertsService.createPost(req.user!.userId, req.body);
    res.status(201).json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

export const getExpertPosts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const posts = await expertsService.getExpertPosts(Number(req.params.id));
    res.json({ success: true, data: posts });
  } catch (error) {
    next(error);
  }
};

export const getExpertReviews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { expertId: Number(req.params.id) },
      include: {
        seeker: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: reviews });
  } catch (error) {
    next(error);
  }
};

export const getEarnings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const earnings = await expertsService.getEarnings(req.user!.userId);
    res.json({ success: true, data: earnings });
  } catch (error) {
    next(error);
  }
};

export const withdrawEarnings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await expertsService.withdrawEarnings(req.user!.userId, req.body.amount);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getDashboard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const dashboard = await expertsService.getDashboard(req.user!.userId);
    res.json({ success: true, data: dashboard });
  } catch (error) {
    next(error);
  }
};
