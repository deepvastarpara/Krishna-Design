import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";

import {
  updateProfile,
  updateCompany,
  changePassword,
} from "../controllers/user.controller";

import {
  updateProfileSchema,
  updateCompanySchema,
  changePasswordSchema,
} from "../validation/user.validation";

const router = Router();

/* =========================
   Protect All User Routes
========================= */

router.use(authenticate);

/* =========================
   User Profile / Company / Password
   FIX: validate() middleware wired in for all three routes
========================= */

router.put("/profile", validate(updateProfileSchema), updateProfile);
router.put("/company", validate(updateCompanySchema), updateCompany);
router.put("/password", validate(changePasswordSchema), changePassword);

export default router;
