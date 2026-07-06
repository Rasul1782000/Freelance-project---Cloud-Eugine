import { Request, Response, NextFunction } from "express";
import * as conversationsService from "./conversations.service.js";

export const getConversations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const conversations = await conversationsService.getConversations(req.user!.userId);
    res.json({ success: true, data: conversations });
  } catch (error) {
    next(error);
  }
};

export const getMessages = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const messages = await conversationsService.getMessages(
      Number(req.params.id),
      req.user!.userId
    );
    res.json({ success: true, data: messages });
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const message = await conversationsService.sendMessage(
      Number(req.params.id),
      req.user!.userId,
      req.body.content
    );
    res.status(201).json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
};
