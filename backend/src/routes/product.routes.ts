import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";

import {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller";

import {
  createProductSchema,
  updateProductSchema,
} from "../validation/product.validation";

const router = Router();

/* =========================
   Protect All Product Routes
========================= */

router.use(authenticate);

/* =========================
   Product CRUD
   FIX: validate() middleware wired in for POST and PUT
========================= */

router.get("/", getAllProducts);
router.post("/", validate(createProductSchema), createProduct);
router.put("/:id", validate(updateProductSchema), updateProduct);
router.delete("/:id", deleteProduct);

export default router;
