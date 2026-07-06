import { Request, Response, NextFunction } from "express";
import * as programsService from "./programs.service.js";

export const searchPrograms = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await programsService.searchPrograms(req.query as any);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const getProgramDetail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const program = await programsService.getProgramDetail(Number(req.params.id));
    res.json({ success: true, data: program });
  } catch (error) {
    next(error);
  }
};

export const createProgram = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const program = await programsService.createProgram(req.user!.userId, req.body);
    res.status(201).json({ success: true, data: program });
  } catch (error) {
    next(error);
  }
};

export const updateProgram = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const program = await programsService.updateProgram(req.user!.userId, Number(req.params.id), req.body);
    res.json({ success: true, data: program });
  } catch (error) {
    next(error);
  }
};

export const deleteProgram = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await programsService.deleteProgram(req.user!.userId, Number(req.params.id));
    res.json({ success: true, message: "Program deleted" });
  } catch (error) {
    next(error);
  }
};

export const enrollProgram = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const enrollment = await programsService.enrollProgram(req.user!.userId, Number(req.params.id));
    res.status(201).json({ success: true, data: enrollment });
  } catch (error) {
    next(error);
  }
};

export const getMyEnrollments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const enrollments = await programsService.getMyEnrollments(req.user!.userId);
    res.json({ success: true, data: enrollments });
  } catch (error) {
    next(error);
  }
};