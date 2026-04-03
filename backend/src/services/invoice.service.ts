import mongoose from "mongoose";
import { Invoice, InvoiceStatus } from "../models/invoice.model";
import { Party } from "../models/party.model";
import { Product } from "../models/product.model";
import { User } from "../models/user.model";
import { calculateInvoice } from "../utils/invoiceCalculator";
import { AppError } from "../utils/appError";
import { ErrorCode } from "../enums/error-code.enums";
import { HttpStatusCode } from "../config/http.config";
import { CreateInvoiceInput } from "../validation/invoice.validation";

export class InvoiceService {
  /* =========================
     Generate Next Bill Number
     NOTE: $inc is atomic per document, but invoice creation is not wrapped
     in a session. The unique index on { userId, billNo } will reject true
     duplicates — treat a MongoServerError code 11000 in the controller as
     a retriable condition if needed.
  ========================= */

  private async nextBillNo(userId: string): Promise<string> {
    const user = await User.findByIdAndUpdate(
      userId,
      { $inc: { "company.invoiceCounter": 1 } },
      { new: true }
    );

    if (!user) {
      throw AppError.notFound("User not found", ErrorCode.USER_NOT_FOUND);
    }

    const prefix = user.company.invoicePrefix || "INV";
    const counter = user.company.invoiceCounter;

    return `${prefix}-${String(counter).padStart(3, "0")}`;
  }

  /* =========================
     Get All Invoices
  ========================= */

  async getAll(userId: string, status?: string) {
    const filter: Record<string, unknown> = { userId };

    if (status && status !== "all") {
      filter.status = status;
    }

    return Invoice.find(filter).sort({ createdAt: -1 });
  }

  /* =========================
     Get Invoice By ID
  ========================= */

  async getById(userId: string, invoiceId: string) {
    const invoice = await Invoice.findOne({ _id: invoiceId, userId });

    if (!invoice) {
      throw AppError.notFound("Invoice not found", ErrorCode.INVOICE_NOT_FOUND);
    }

    return invoice;
  }

  /* =========================
     Create Invoice
     FIX: typed input (CreateInvoiceInput), challanNo saved, discPercent
          field name aligned, discPercent default is 0 (not 5)
  ========================= */

  async create(userId: string, data: CreateInvoiceInput) {
    const billNo = await this.nextBillNo(userId);

    // Fetch party
    const party = await Party.findOne({ _id: data.partyId, userId });

    if (!party) {
      throw AppError.notFound("Party not found", ErrorCode.PARTY_NOT_FOUND);
    }

    // Fetch all products in one query
    const productCodes = data.items.map((i) => i.productCode);

    const products = await Product.find({
      code: { $in: productCodes },
      userId,
    });

    const productMap = new Map(products.map((p) => [p.code, p]));

    // Prepare items for calculator
    const preparedItems = data.items.map((item) => {
      const product = productMap.get(item.productCode);

      if (!product) {
        throw new AppError(
          `Product not found: ${item.productCode}`,
          HttpStatusCode.BAD_REQUEST,
          ErrorCode.PRODUCT_NOT_FOUND
        );
      }

      return {
        qty: item.qty,
        rate: item.rate ?? product.defaultRate,
        // FIX: field name was discountPercent in old schema — now correctly discPercent
        // FIX: default is 0, not 5
        discPercent: item.discPercent ?? 0,
        gstPercent: product.gstPercent,
        productCode: product.code,
        productName: product.name,
        hsnCode: product.hsnCode,
        uom: product.uom,
      };
    });

    // Calculate totals
    const calc = calculateInvoice(preparedItems, data.isSameState);

    const items = calc.items.map((item, index) => ({
      ...item,
      productCode: preparedItems[index].productCode,
      productName: preparedItems[index].productName,
      hsnCode: preparedItems[index].hsnCode,
      uom: preparedItems[index].uom,
    }));

    const {
      subtotal,
      totalDiscount,
      beforeTaxTotal,
      totalSgst,
      totalCgst,
      totalIgst,
      totalGst,
      grandTotal,
    } = calc.totals;

    const invoice = await Invoice.create({
      userId,
      billNo,
      billDate: data.billDate,
      // FIX: challanNo was silently dropped before
      challanNo: data.challanNo,

      isSameState: data.isSameState,

      partyId: party._id,
      partyCode: party.code,
      partyName: party.name,
      partyAddress: party.address,
      partyState: party.state,
      partyGstNo: party.gstNo,
      partyPanNo: party.panNo,
      partyContactNo: party.contactNo,

      items,

      subtotal,
      totalDiscount,
      beforeTaxTotal,
      totalSgst,
      totalCgst,
      totalIgst,
      totalGst,
      grandTotal,

      notes: data.notes,
      status: data.status ?? "pending",
    });

    return invoice;
  }

  /* =========================
     Update Invoice Status
  ========================= */

  async updateStatus(userId: string, invoiceId: string, status: InvoiceStatus) {
    const invoice = await Invoice.findOneAndUpdate(
      { _id: invoiceId, userId },
      { $set: { status } },
      { new: true }
    );

    if (!invoice) {
      throw AppError.notFound("Invoice not found", ErrorCode.INVOICE_NOT_FOUND);
    }

    return invoice;
  }

  /* =========================
     Delete Invoice
  ========================= */

  async delete(userId: string, invoiceId: string) {
    const invoice = await Invoice.findOneAndDelete({ _id: invoiceId, userId });

    if (!invoice) {
      throw AppError.notFound("Invoice not found", ErrorCode.INVOICE_NOT_FOUND);
    }
  }

  /* =========================
     Dashboard Statistics
     FIX: replaced double full-collection fetch + JS reduce with a single
          MongoDB aggregation pipeline. Much faster at scale.
  ========================= */

  async getDashboardStats(userId: string) {
    const [statsRaw, recent] = await Promise.all([
      Invoice.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            total: { $sum: "$grandTotal" },
          },
        },
      ]),
      Invoice.find({ userId }).sort({ createdAt: -1 }).limit(10),
    ]);

    const stats = {
      totalRevenue: 0,
      paidCount: 0,
      pendingAmt: 0,
      pendingCount: 0,
      overdueCount: 0,
      draftCount: 0,
    };

    for (const row of statsRaw) {
      switch (row._id as InvoiceStatus) {
        case "paid":
          stats.totalRevenue = row.total;
          stats.paidCount = row.count;
          break;
        case "pending":
          stats.pendingAmt = row.total;
          stats.pendingCount = row.count;
          break;
        case "overdue":
          stats.overdueCount = row.count;
          break;
        case "draft":
          stats.draftCount = row.count;
          break;
      }
    }

    return { stats, recent };
  }
}

export const invoiceService = new InvoiceService();
