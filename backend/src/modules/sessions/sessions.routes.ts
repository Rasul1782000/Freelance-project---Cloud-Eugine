import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import * as sessionsController from "./sessions.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", sessionsController.getMySessions);

router.get("/:id", sessionsController.getSessionDetail);

router.post("/", sessionsController.createSession);

router.put("/:id", sessionsController.updateSession);

router.post("/:id/complete", sessionsController.completeSession);

router.post("/:id/cancel", sessionsController.cancelSession);

export default router;