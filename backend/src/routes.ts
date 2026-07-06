import { Router } from "express";
import authRoutes from "./modules/auth/auth.routes.js";
import usersRoutes from "./modules/users/users.routes.js";
import trainersRoutes from "./modules/trainers/trainers.routes.js";
import expertsRoutes from "./modules/experts/experts.routes.js";
import programsRoutes from "./modules/programs/programs.routes.js";
import sessionsRoutes from "./modules/sessions/sessions.routes.js";
import exercisesRoutes from "./modules/exercises/exercises.routes.js";
import progressRoutes from "./modules/progress/progress.routes.js";
import paymentsRoutes from "./modules/payments/payments.routes.js";
import reviewsRoutes from "./modules/reviews/reviews.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import notificationsRoutes from "./modules/notifications/notifications.routes.js";
import consultationsRoutes from "./modules/consultations/consultations.routes.js";
import { generalLimiter } from "./middleware/rateLimiter.js";

const router = Router();

router.use(generalLimiter);

router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/trainers", trainersRoutes);
router.use("/experts", expertsRoutes);
router.use("/programs", programsRoutes);
router.use("/sessions", sessionsRoutes);
router.use("/exercises", exercisesRoutes);
router.use("/progress", progressRoutes);
router.use("/payments", paymentsRoutes);
router.use("/reviews", reviewsRoutes);
router.use("/admin", adminRoutes);
router.use("/notifications", notificationsRoutes);
router.use("/consultations", consultationsRoutes);

router.get("/health", (_req, res) => {
  res.json({ success: true, message: "FitnessHub API is running", timestamp: new Date().toISOString() });
});

export default router;