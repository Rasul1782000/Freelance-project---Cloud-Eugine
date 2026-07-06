import { Request, Response, NextFunction } from "express";
import * as consultationsService from "./consultations.service.js";

export const createConsultation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const consultation = await consultationsService.createConsultation(
      req.user!.userId,
      req.body
    );
    res.status(201).json({ success: true, data: consultation });
  } catch (error) {
    next(error);
  }
};

export const getConsultations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const consultations = await consultationsService.getConsultations(
      req.user!.userId,
      req.user!.role,
      req.query as any
    );
    res.json({ success: true, data: consultations });
  } catch (error) {
    next(error);
  }
};

export const getConsultation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const consultation = await consultationsService.getConsultation(
      Number(req.params.id),
      req.user!.userId
    );
    res.json({ success: true, data: consultation });
  } catch (error) {
    next(error);
  }
};

export const acceptConsultation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const consultation = await consultationsService.acceptConsultation(
      Number(req.params.id),
      req.user!.userId
    );
    res.json({ success: true, data: consultation });
  } catch (error) {
    next(error);
  }
};

export const declineConsultation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const consultation = await consultationsService.declineConsultation(
      Number(req.params.id),
      req.user!.userId
    );
    res.json({ success: true, data: consultation });
  } catch (error) {
    next(error);
  }
};

export const completeConsultation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const consultation = await consultationsService.completeConsultation(
      Number(req.params.id),
      req.user!.userId
    );
    res.json({ success: true, data: consultation });
  } catch (error) {
    next(error);
  }
};

export const cancelConsultation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const consultation = await consultationsService.cancelConsultation(
      Number(req.params.id),
      req.user!.userId,
      req.body.reason
    );
    res.json({ success: true, data: consultation });
  } catch (error) {
    next(error);
  }
};

export const rescheduleConsultation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const consultation = await consultationsService.rescheduleConsultation(
      Number(req.params.id),
      req.user!.userId,
      req.body.scheduledAt
    );
    res.json({ success: true, data: consultation });
  } catch (error) {
    next(error);
  }
};
