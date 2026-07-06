import { Request, Response, NextFunction } from "express";
import * as exercisesService from "./exercises.service.js";

export const searchExercises = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await exercisesService.searchExercises(req.query as any);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const getExercise = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const exercise = await exercisesService.getExercise(Number(req.params.id));
    res.json({ success: true, data: exercise });
  } catch (error) {
    next(error);
  }
};

export const getMuscleGroups = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const groups = await exercisesService.getMuscleGroups();
    res.json({ success: true, data: groups });
  } catch (error) {
    next(error);
  }
};