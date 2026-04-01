import { Product } from "../models/product.model";
import { AppError } from "../utils/appError";
import { ErrorCode } from "../enums/error-code.enums";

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

  async create(userId: string, data: any) {

    const existing = await Product.findOne({
      userId,
      code: data.code,
    });

    if (existing) {
      throw new AppError(
        "Product code already exists",
        409,
        ErrorCode.PRODUCT_ALREADY_EXISTS
      );
    }

    const product = await Product.create({
      userId,
      ...data,
    });

    return product;
  }

  /* =========================
     Update Product
  ========================= */

  async update(userId: string, productId: string, data: any) {

    const product = await Product.findOneAndUpdate(
      { _id: productId, userId },
      { $set: data },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      throw AppError.notFound(
        "Product not found",
        ErrorCode.PRODUCT_NOT_FOUND
      );
    }

    return product;
  }

  /* =========================
     Delete Product
  ========================= */

  async delete(userId: string, productId: string) {

    const product = await Product.findOneAndDelete({
      _id: productId,
      userId,
    });

    if (!product) {
      throw AppError.notFound(
        "Product not found",
        ErrorCode.PRODUCT_NOT_FOUND
      );
    }

    return true;
  }
}

export const productService = new ProductService();