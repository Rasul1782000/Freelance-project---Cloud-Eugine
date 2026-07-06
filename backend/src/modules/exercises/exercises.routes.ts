import { Router } from "express";
import * as exercisesController from "./exercises.controller.js";

const router = Router();

router.get("/", exercisesController.searchExercises);

router.get("/muscle-groups", exercisesController.getMuscleGroups);

router.get("/:id", exercisesController.getExercise);

export default router;