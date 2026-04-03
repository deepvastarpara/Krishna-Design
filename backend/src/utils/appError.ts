import { HttpStatusCode, HttpStatusCodeType } from "../config/http.config";
import { ErrorCode } from "../enums/error-code.enums";

export class AppError extends Error {
  public readonly statusCode: HttpStatusCodeType;
  public readonly errorCode: ErrorCode;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode: HttpStatusCodeType = HttpStatusCode.INTERNAL_SERVER_ERROR,
    errorCode: ErrorCode = ErrorCode.INTERNAL_SERVER_ERROR,
    isOperational: boolean = true
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(
    message: string,
    errorCode: ErrorCode = ErrorCode.BAD_REQUEST
  ) {
    return new AppError(message, HttpStatusCode.BAD_REQUEST, errorCode);
  }

  static unauthorized(
    message: string,
    errorCode: ErrorCode = ErrorCode.AUTH_UNAUTHORIZED
  ) {
    return new AppError(message, HttpStatusCode.UNAUTHORIZED, errorCode);
  }

  static forbidden(
    message: string,
    errorCode: ErrorCode = ErrorCode.FORBIDDEN
  ) {
    return new AppError(message, HttpStatusCode.FORBIDDEN, errorCode);
  }

  static notFound(message: string, errorCode: ErrorCode = ErrorCode.NOT_FOUND) {
    return new AppError(message, HttpStatusCode.NOT_FOUND, errorCode);
  }

  // FIX: default errorCode changed from USER_ALREADY_EXISTS to a generic conflict code.
  // Callers that need a specific code (PARTY_ALREADY_EXISTS etc.) must pass it explicitly.
  static conflict(
    message: string,
    errorCode: ErrorCode = ErrorCode.BAD_REQUEST
  ) {
    return new AppError(message, HttpStatusCode.CONFLICT, errorCode);
  }

  static internal(message: string = "Internal Server Error") {
    return new AppError(
      message,
      HttpStatusCode.INTERNAL_SERVER_ERROR,
      ErrorCode.INTERNAL_SERVER_ERROR,
      false
    );
  }
}
