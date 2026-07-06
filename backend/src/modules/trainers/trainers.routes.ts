import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import * as trainersController from "./trainers.controller.js";

const router = Router();

router.get("/", trainersController.searchTrainers);

router.get("/:id", trainersController.getTrainerProfile);

router.get("/:id/availability", trainersController.getAvailableSlots);

router.get("/:id/reviews", trainersController.getTrainerReviews);

router.get("/:id/programs", trainersController.getTrainerPrograms);

router.use(authenticate);

router.put("/profile", trainersController.updateTrainerProfile);

router.get("/me/availability", trainersController.getMyAvailability);

router.post("/availability/weekly", trainersController.setWeeklyAvailability);

router.post("/availability/custom", trainersController.setCustomAvailability);

router.get("/dashboard", trainersController.getDashboard);

router.get("/earnings", trainersController.getEarnings);

router.post("/earnings/withdraw", trainersController.withdrawEarnings);

export default router;