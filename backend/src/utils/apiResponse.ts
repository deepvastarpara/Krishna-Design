import { Response } from "express";
import { HttpStatusCode, HttpStatusCodeType } from "../config/http.config";

interface SuccessResponseOptions<T> {
  res: Response;
  message: string;
  data?: T;
  statusCode?: HttpStatusCodeType;
}

export const sendSuccess = <T>({
  res,
  message,
  data,
  statusCode = HttpStatusCode.OK,
}: SuccessResponseOptions<T>): Response => {
  return res.status(statusCode).json({
    success: true,
    message,
    data: data ?? null,
  });
};
