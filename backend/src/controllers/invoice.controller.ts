import { Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { invoiceService } from "../services/invoice.service";
import { sendSuccess } from "../utils/apiResponse";
import { HttpStatusCode } from "../config/http.config";
import { AuthRequest } from "../@types";

/* =========================
   Dashboard
========================= */

export const getDashboard = asyncHandler(
  async (req: AuthRequest, res: Response) => {

    const userId = req.user!.userId;

    const data = await invoiceService.getDashboardStats(userId);

    return sendSuccess({
      res,
      message: "Dashboard fetched",
      data,
    });

  }
);

/* =========================
   Get All Invoices
========================= */

export const getAllInvoices = asyncHandler(
  async (req: AuthRequest, res: Response) => {

    const userId = req.user!.userId;
    const { status } = req.query as { status?: string };

    const invoices = await invoiceService.getAll(userId, status);

    return sendSuccess({
      res,
      message: "Invoices fetched",
      data: { invoices },
    });

  }
);

/* =========================
   Get Invoice By ID
========================= */

export const getInvoiceById = asyncHandler(
  async (req: AuthRequest, res: Response) => {

    const userId = req.user!.userId;
    const invoiceId = req.params.id as string;

    const invoice = await invoiceService.getById(userId, invoiceId);

    return sendSuccess({
      res,
      message: "Invoice fetched",
      data: { invoice },
    });

  }
);

/* =========================
   Create Invoice
========================= */

export const createInvoice = asyncHandler(
  async (req: AuthRequest, res: Response) => {

    const userId = req.user!.userId;

    const invoice = await invoiceService.create(
      userId,
      req.body
    );

    return sendSuccess({
      res,
      message: "Invoice created",
      data: { invoice },
      statusCode: HttpStatusCode.CREATED,
    });

  }
);

/* =========================
   Update Invoice Status
========================= */

export const updateInvoiceStatus = asyncHandler(
  async (req: AuthRequest, res: Response) => {

    const userId = req.user!.userId;
    const invoiceId = req.params.id as string;

    const invoice = await invoiceService.updateStatus(
      userId,
      invoiceId,
      req.body.status
    );

    return sendSuccess({
      res,
      message: "Status updated",
      data: { invoice },
    });

  }
);

/* =========================
   Delete Invoice
========================= */

export const deleteInvoice = asyncHandler(
  async (req: AuthRequest, res: Response) => {

    const userId = req.user!.userId;
    const invoiceId = req.params.id as string;

    await invoiceService.delete(userId, invoiceId);

    return sendSuccess({
      res,
      message: "Invoice deleted",
    });

  }
);