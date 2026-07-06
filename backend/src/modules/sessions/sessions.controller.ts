import { Request, Response, NextFunction } from "express";
import * as sessionsService from "./sessions.service.js";

export const getMySessions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sessions = await sessionsService.getMySessions(req.user!.userId, req.user!.role, req.query as any);
    res.json({ success: true, data: sessions });
  } catch (error) {
    next(error);
  }
};

export const getSessionDetail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const session = await sessionsService.getSessionDetail(Number(req.params.id));
    res.json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

export const createSession = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const session = await sessionsService.createSession(req.user!.userId, req.body);
    res.status(201).json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

export const updateSession = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const session = await sessionsService.updateSession(req.user!.userId, Number(req.params.id), req.body);
    res.json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

export const completeSession = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const session = await sessionsService.completeSession(Number(req.params.id), req.body);
    res.json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

export const cancelSession = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await sessionsService.cancelSession(req.user!.userId, Number(req.params.id), req.body.reason);
    res.json({ success: true, message: "Session cancelled" });
  } catch (error) {
    next(error);
  }
};