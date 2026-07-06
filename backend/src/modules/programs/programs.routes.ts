import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import * as programsController from "./programs.controller.js";

const router = Router();

router.get("/", programsController.searchPrograms);

router.get("/:id", programsController.getProgramDetail);

router.use(authenticate);

router.post("/", programsController.createProgram);

router.put("/:id", programsController.updateProgram);

router.delete("/:id", programsController.deleteProgram);

router.post("/:id/enroll", programsController.enrollProgram);

router.get("/my/enrollments", programsController.getMyEnrollments);

export default router;