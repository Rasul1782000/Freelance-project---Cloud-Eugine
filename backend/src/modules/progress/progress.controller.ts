import { Request, Response, NextFunction } from "express";
import * as progressService from "./progress.service.js";

export const getWorkoutHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await progressService.getWorkoutHistory(req.user!.userId, req.query as any);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const getWorkoutDetail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workout = await progressService.getWorkoutDetail(req.user!.userId, Number(req.params.id));
    res.json({ success: true, data: workout });
  } catch (error) {
    next(error);
  }
};

export const saveMeasurement = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const measurement = await progressService.saveMeasurement(req.user!.userId, req.body);
    res.status(201).json({ success: true, data: measurement });
  } catch (error) {
    next(error);
  }
};

export const getMeasurements = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const measurements = await progressService.getMeasurements(req.user!.userId, req.query as any);
    res.json({ success: true, data: measurements });
  } catch (error) {
    next(error);
  }
};

export const getPersonalRecords = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const records = await progressService.getPersonalRecords(req.user!.userId);
    res.json({ success: true, data: records });
  } catch (error) {
    next(error);
  }
};

export const getVolumeOverTime = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const volume = await progressService.getVolumeOverTime(req.user!.userId, req.query as any);
    res.json({ success: true, data: volume });
  } catch (error) {
    next(error);
  }
};