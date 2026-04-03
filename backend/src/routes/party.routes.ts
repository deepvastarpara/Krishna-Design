import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";

import {
  getAllParties,
  createParty,
  updateParty,
  deleteParty,
} from "../controllers/party.controller";

import {
  createPartySchema,
  updatePartySchema,
} from "../validation/party.validation";

const router = Router();

/* =========================
   Protect All Party Routes
========================= */

router.use(authenticate);

/* =========================
   Party CRUD
   FIX: validate() middleware wired in for POST and PUT
========================= */

router.get("/", getAllParties);
router.post("/", validate(createPartySchema), createParty);
router.put("/:id", validate(updatePartySchema), updateParty);
router.delete("/:id", deleteParty);

export default router;
