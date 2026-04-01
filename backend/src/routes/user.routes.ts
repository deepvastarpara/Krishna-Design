import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import {
updateProfile,
updateCompany,
changePassword,
} from "../controllers/user.controller";

const router = Router();

/* =========================
Protect All User Routes
========================= */

router.use(authenticate);

/* =========================
User Profile
========================= */

router.put("/profile", updateProfile);

/* =========================
Company Settings
========================= */

router.put("/company", updateCompany);

/* =========================
Change Password
========================= */

router.put("/password", changePassword);

export default router;