import { Request, Response, NextFunction } from "express";
import { ZodTypeAny, ZodError } from "zod";
import { AppError } from "../utils/appError";
import { ErrorCode } from "../enums/error-code.enums";
import { HttpStatusCode } from "../config/http.config";

export const validate =
  (schema: ZodTypeAny) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await schema.parseAsync({
        body: req.body,
        params: req.params,
        query: req.query,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const messages = error.issues.map((e) => e.message).join(", ");
        return next(
          new AppError(
            messages,
            HttpStatusCode.BAD_REQUEST,
            ErrorCode.VALIDATION_ERROR
          )
        );
      }
      next(error);
    }
  };
