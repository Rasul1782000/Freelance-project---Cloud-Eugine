import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { upload } from "../../middleware/upload.js";
import { updateProfileSchema } from "../../shared/validators.js";
import * as usersController from "./users.controller.js";

const router = Router();

router.get("/me", authenticate, usersController.getProfile);
router.put("/me", authenticate, validate(updateProfileSchema), usersController.updateProfile);
router.post("/me/photo", authenticate, upload.single("avatar"), usersController.uploadPhoto);

export default router;
