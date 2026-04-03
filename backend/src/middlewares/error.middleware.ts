import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/appError";
import { HttpStatusCode } from "../config/http.config";
import { ErrorCode } from "../enums/error-code.enums";
import { appConfig } from "../config/app.config";

interface ErrorResponse {
  success: false;
  message: string;
  errorCode: ErrorCode;
  statusCode: number;
  stack?: string;
}

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void => {
  console.error(`[ERROR] ${err.name}: ${err.message}`, {
    path: req.path,
    method: req.method,
    stack: err.stack,
  });

  // Handle AppError (operational errors)
  if (err instanceof AppError) {
    const response: ErrorResponse = {
      success: false,
      message: err.message,
      errorCode: err.errorCode,
      statusCode: err.statusCode,
    };

    if (appConfig.NODE_ENV === "development") {
      response.stack = err.stack;
    }

    res.status(err.statusCode).json(response);
    return;
  }

  // Handle Mongoose duplicate key error
  if ((err as any).code === 11000) {
    res.status(HttpStatusCode.CONFLICT).json({
      success: false,
      message: "A resource with that value already exists",
      errorCode: ErrorCode.USER_ALREADY_EXISTS,
      statusCode: HttpStatusCode.CONFLICT,
    });
    return;
  }

  // Handle Mongoose validation errors
  if (err.name === "ValidationError") {
    res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: err.message,
      errorCode: ErrorCode.VALIDATION_ERROR,
      statusCode: HttpStatusCode.BAD_REQUEST,
    });
    return;
  }

  // Unknown / unhandled errors
  res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
    success: false,
    message:
      appConfig.NODE_ENV === "development"
        ? err.message
        : "Something went wrong. Please try again.",
    errorCode: ErrorCode.INTERNAL_SERVER_ERROR,
    statusCode: HttpStatusCode.INTERNAL_SERVER_ERROR,
    ...(appConfig.NODE_ENV === "development" && { stack: err.stack }),
  });
};
