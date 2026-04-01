import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import {
  getAllParties,
  createParty,
  updateParty,
  deleteParty,
} from "../controllers/party.controller";

const router = Router();

/* =========================
   Protect All Party Routes
========================= */

router.use(authenticate);

/* =========================
   Party CRUD
========================= */

router.get("/", getAllParties);
router.post("/", createParty);
router.put("/:id", updateParty);
router.delete("/:id", deleteParty);

export default router;