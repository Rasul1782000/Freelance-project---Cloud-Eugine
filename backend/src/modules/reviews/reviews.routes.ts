import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { reviewSchema } from "../../shared/validators.js";
import * as reviewsController from "./reviews.controller.js";

const router = Router();

router.post("/", authenticate, validate(reviewSchema), reviewsController.createReview);
router.put("/:id/flag", authenticate, reviewsController.flagReview);

export default router;
