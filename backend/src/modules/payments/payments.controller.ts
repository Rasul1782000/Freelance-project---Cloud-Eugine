import { Request, Response, NextFunction } from "express";
import * as paymentsService from "./payments.service.js";

export const createPaymentIntent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await paymentsService.createPaymentIntent(
      req.user!.userId,
      req.body.consultationId
    );
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const confirmPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await paymentsService.confirmPayment(
      req.user!.userId,
      req.body.paymentIntentId
    );
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const createAccountLink = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await paymentsService.createAccountLink(req.user!.userId);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getAccountStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await paymentsService.getAccountStatus(req.user!.userId);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getPaymentHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await paymentsService.getPaymentHistory(req.user!.userId);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const handleWebhook = async (req: Request, res: Response) => {
  try {
    const result = await paymentsService.handleWebhook(
      req.body,
      req.headers["stripe-signature"] as string
    );
    res.json({ received: true, data: result });
  } catch (error: any) {
    res.status(400).json({ received: false, error: error.message });
  }
};
