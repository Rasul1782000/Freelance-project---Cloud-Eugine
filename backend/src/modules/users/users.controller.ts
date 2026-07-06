import { Request, Response, NextFunction } from "express";
import * as usersService from "./users.service.js";

export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await usersService.getProfile(req.user!.userId);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await usersService.updateProfile(req.user!.userId, req.body);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const uploadPhoto = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const file = req.file;
    if (!file) {
      res.status(400).json({ success: false, message: "No file uploaded" });
      return;
    }
    const user = await usersService.updateProfile(req.user!.userId, {
      avatar: `/uploads/${file.filename}`,
    });
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};
