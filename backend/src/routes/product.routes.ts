import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller";

const router = Router();

/* =========================
   Protect All Product Routes
========================= */

router.use(authenticate);

/* =========================
   Product CRUD
========================= */

router.get("/", getAllProducts);
router.post("/", createProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;