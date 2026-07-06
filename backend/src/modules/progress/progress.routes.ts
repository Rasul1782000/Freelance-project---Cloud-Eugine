import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import * as progressController from "./progress.controller.js";

const router = Router();

router.use(authenticate);

router.get("/workouts", progressController.getWorkoutHistory);

router.get("/workouts/:id", progressController.getWorkoutDetail);

router.post("/measurements", progressController.saveMeasurement);

router.get("/measurements", progressController.getMeasurements);

router.get("/personal-records", progressController.getPersonalRecords);

router.get("/volume", progressController.getVolumeOverTime);

export default router;