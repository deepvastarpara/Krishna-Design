import { Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { productService } from "../services/product.service";
import { sendSuccess } from "../utils/apiResponse";
import { HttpStatusCode } from "../config/http.config";
import { AuthRequest } from "../@types";

/* =========================
Get All Products
========================= */

export const getAllProducts = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;

    const products = await productService.getAll(userId);

    return sendSuccess({
      res,
      message: "Products fetched successfully",
      data: { products },
    });
  }
);

/* =========================
Create Product
========================= */

export const createProduct = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;

    const product = await productService.create(userId, req.body);

    return sendSuccess({
      res,
      message: "Product created successfully",
      data: { product },
      statusCode: HttpStatusCode.CREATED,
    });
  }
);

/* =========================
Update Product
========================= */

export const updateProduct = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const productId = req.params.id as string;

    const product = await productService.update(userId, productId, req.body);

    return sendSuccess({
      res,
      message: "Product updated successfully",
      data: { product },
    });
  }
);

/* =========================
Delete Product
========================= */

export const deleteProduct = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const productId = req.params.id as string;

    await productService.delete(userId, productId);

    return sendSuccess({
      res,
      message: "Product deleted successfully",
    });
  }
);
