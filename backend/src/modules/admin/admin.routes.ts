import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.js";
import * as adminController from "./admin.controller.js";

const router = Router();

router.use(authenticate);
router.use(authorize("ADMIN"));

// Expert verification
router.get("/experts/pending", adminController.getPendingExperts);
router.post("/experts/:id/verify", adminController.verifyExpert);

// Users
router.get("/users", adminController.getUsers);
router.put("/users/:id/role", adminController.updateUserRole);
router.put("/users/:id/toggle-active", adminController.toggleUserActive);

// Analytics
router.get("/analytics", adminController.getAnalytics);

// Commissions
router.get("/commissions", adminController.getCommissions);
router.post("/commissions", adminController.createCommission);
router.put("/commissions/:id", adminController.updateCommission);

// Categories
router.get("/categories", adminController.getCategories);
router.post("/categories", adminController.createCategory);
router.put("/categories/:id", adminController.updateCategory);
router.delete("/categories/:id", adminController.deleteCategory);

export default router;
