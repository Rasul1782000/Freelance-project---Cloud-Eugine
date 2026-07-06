import { Request, Response, NextFunction } from "express";
import * as reviewsService from "./reviews.service.js";

export const createReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const review = await reviewsService.createReview(req.user!.userId, req.body);
    res.status(201).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
};

export const flagReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const review = await reviewsService.flagReview(Number(req.params.id));
    res.json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
};
