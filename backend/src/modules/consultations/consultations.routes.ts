import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { createConsultationSchema } from "../../shared/validators.js";
import * as consultationsController from "./consultations.controller.js";

const router = Router();

router.use(authenticate);

router.post("/", validate(createConsultationSchema), consultationsController.createConsultation);
router.get("/", consultationsController.getConsultations);
router.get("/:id", consultationsController.getConsultation);
router.put("/:id/accept", consultationsController.acceptConsultation);
router.put("/:id/decline", consultationsController.declineConsultation);
router.put("/:id/complete", consultationsController.completeConsultation);
router.put("/:id/cancel", consultationsController.cancelConsultation);
router.put("/:id/reschedule", consultationsController.rescheduleConsultation);

export default router;
