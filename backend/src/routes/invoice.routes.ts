import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";

import {
  getDashboard,
  getAllInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoiceStatus,
  deleteInvoice
} from "../controllers/invoice.controller";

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
router.post("/", createInvoice);
router.patch("/:id/status", updateInvoiceStatus);
router.delete("/:id", deleteInvoice);

export default router;