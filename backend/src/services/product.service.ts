import { Product } from "../models/product.model";
import { AppError } from "../utils/appError";
import { ErrorCode } from "../enums/error-code.enums";
import {
  CreateProductInput,
  UpdateProductInput,
} from "../validation/product.validation";

export class ProductService {
  /* =========================
     Get All Products
  ========================= */

  async getAll(userId: string) {
    return Product.find({ userId }).sort({ createdAt: -1 });
  }

  /* =========================
     Create Product
  ========================= */

  async create(userId: string, data: CreateProductInput) {
    const existing = await Product.findOne({ userId, code: data.code });

    if (existing) {
      throw AppError.conflict(
        "A product with this code already exists",
        ErrorCode.PRODUCT_ALREADY_EXISTS
      );
    }

    return Product.create({ userId, ...data });
  }

  /* =========================
     Update Product
  ========================= */

  async update(userId: string, productId: string, data: UpdateProductInput) {
    const product = await Product.findOneAndUpdate(
      { _id: productId, userId },
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!product) {
      throw AppError.notFound("Product not found", ErrorCode.PRODUCT_NOT_FOUND);
    }

    return product;
  }

  /* =========================
     Delete Product
  ========================= */

  async delete(userId: string, productId: string) {
    const product = await Product.findOneAndDelete({ _id: productId, userId });

    if (!product) {
      throw AppError.notFound("Product not found", ErrorCode.PRODUCT_NOT_FOUND);
    }

    return true;
  }
}

export const productService = new ProductService();
