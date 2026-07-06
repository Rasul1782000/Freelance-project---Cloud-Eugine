import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import * as paymentsController from "./payments.controller.js";

const router = Router();

router.post("/webhook", paymentsController.handleWebhook);
router.use(authenticate);

router.post("/create-payment-intent", paymentsController.createPaymentIntent);
router.post("/confirm-payment", paymentsController.confirmPayment);
router.post("/create-account-link", paymentsController.createAccountLink);
router.get("/account-status", paymentsController.getAccountStatus);
router.get("/history", paymentsController.getPaymentHistory);

export default router;
