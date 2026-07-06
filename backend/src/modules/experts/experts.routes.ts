import { Router } from "express";
import { authenticate, authorize, optionalAuth } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { upload } from "../../middleware/upload.js";
import {
  expertApplicationSchema,
  weeklyAvailabilitySchema,
  customAvailabilitySchema,
} from "../../shared/validators.js";
import * as expertsController from "./experts.controller.js";

const router = Router();

router.get("/search", optionalAuth, expertsController.searchExperts);
router.get("/:id", optionalAuth, expertsController.getExpertProfile);
router.get("/:id/availability/slots", expertsController.getAvailableSlots);
router.get("/:id/posts", expertsController.getExpertPosts);
router.get("/:id/reviews", expertsController.getExpertReviews);

router.use(authenticate);

router.post("/apply", upload.fields([
  { name: "idDocument", maxCount: 1 },
  { name: "credentials", maxCount: 5 },
]), validate(expertApplicationSchema), expertsController.applyExpert);
router.put("/profile", expertsController.updateExpertProfile);
router.get("/me/availability", expertsController.getMyAvailability);
router.post("/availability/weekly", validate(weeklyAvailabilitySchema), expertsController.setWeeklyAvailability);
router.post("/availability/custom", validate(customAvailabilitySchema), expertsController.setCustomAvailability);
router.post("/posts", expertsController.createPost);
router.get("/me/earnings", expertsController.getEarnings);
router.post("/me/earnings/withdraw", expertsController.withdrawEarnings);
router.get("/me/dashboard", expertsController.getDashboard);

export default router;
