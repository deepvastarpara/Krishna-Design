import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";

import {
  getDashboard,
  getAllInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoiceStatus,
  deleteInvoice,
} from "../controllers/invoice.controller";

import {
  createInvoiceSchema,
  updateInvoiceStatusSchema,
} from "../validation/invoice.validation";

const router = Router();

/* =========================
   Protect All Invoice Routes
========================= */

router.use(authenticate);

/* =========================
   Dashboard
========================= */

router.get("/dashboard", getDashboard);

/* =========================
   Invoice CRUD
========================= */

router.get("/", getAllInvoices);
router.get("/:id", getInvoiceById);

// FIX: validation middleware was completely missing on POST and PATCH
router.post("/", validate(createInvoiceSchema), createInvoice);
router.patch(
  "/:id/status",
  validate(updateInvoiceStatusSchema),
  updateInvoiceStatus
);

router.delete("/:id", deleteInvoice);

export default router;
