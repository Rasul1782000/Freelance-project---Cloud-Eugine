import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import * as conversationsController from "./conversations.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", conversationsController.getConversations);
router.get("/:id/messages", conversationsController.getMessages);
router.post("/:id/messages", conversationsController.sendMessage);

export default router;
