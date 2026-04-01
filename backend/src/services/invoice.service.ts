import { Invoice, InvoiceStatus } from "../models/invoice.model";
import { Party } from "../models/party.model";
import { Product } from "../models/product.model";
import { User } from "../models/user.model";
import { calculateInvoice } from "../utils/invoiceCalculator";
import { AppError } from "../utils/appError";
import { ErrorCode } from "../enums/error-code.enums";
import { HttpStatusCode } from "../config/http.config";

export class InvoiceService {

  /* =========================
     Generate Next Bill Number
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

    const filter: any = { userId };

    if (status && status !== "all") {
      filter.status = status;
    }

    return Invoice.find(filter).sort({ createdAt: -1 });
  }

  /* =========================
     Get Invoice By ID
  ========================= */

  async getById(userId: string, invoiceId: string) {

    const invoice = await Invoice.findOne({
      _id: invoiceId,
      userId,
    });

    if (!invoice) {
      throw AppError.notFound(
        "Invoice not found",
        ErrorCode.INVOICE_NOT_FOUND
      );
    }

    return invoice;
  }

  /* =========================
     Create Invoice
  ========================= */

  async create(userId: string, data: any) {

    const billNo = await this.nextBillNo(userId);

    /* ---------- Fetch Party ---------- */

    const party = await Party.findOne({
      _id: data.partyId,
      userId,
    });

    if (!party) {
      throw AppError.notFound(
        "Party not found",
        ErrorCode.PARTY_NOT_FOUND
      );
    }

    /* ---------- Fetch All Products At Once ---------- */

    const productCodes = data.items.map((i: any) => i.productCode);

    const products = await Product.find({
      code: { $in: productCodes },
      userId,
    });

    const productMap = new Map(
      products.map((p) => [p.code, p])
    );

    /* ---------- Prepare Items ---------- */

    const preparedItems = data.items.map((item: any) => {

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
        rate: item.rate || product.defaultRate,
        discPercent: item.discPercent ?? 5,
        gstPercent: product.gstPercent,

        productCode: product.code,
        productName: product.name,
        hsnCode: product.hsnCode,
        uom: product.uom,
      };
    });

    /* ---------- Calculate Totals ---------- */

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

    /* ---------- Save Invoice ---------- */

    const invoice = await Invoice.create({
      userId,
      billNo,
      billDate: data.billDate,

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
      status: data.status || "pending",
    });

    return invoice;
  }

  /* =========================
     Update Invoice Status
  ========================= */

  async updateStatus(
    userId: string,
    invoiceId: string,
    status: InvoiceStatus
  ) {

    const invoice = await Invoice.findOneAndUpdate(
      { _id: invoiceId, userId },
      { $set: { status } },
      { new: true }
    );

    if (!invoice) {
      throw AppError.notFound(
        "Invoice not found",
        ErrorCode.INVOICE_NOT_FOUND
      );
    }

    return invoice;
  }

  /* =========================
     Delete Invoice
  ========================= */

  async delete(userId: string, invoiceId: string) {

    const invoice = await Invoice.findOneAndDelete({
      _id: invoiceId,
      userId,
    });

    if (!invoice) {
      throw AppError.notFound(
        "Invoice not found",
        ErrorCode.INVOICE_NOT_FOUND
      );
    }
  }

  /* =========================
     Dashboard Statistics
  ========================= */

  async getDashboardStats(userId: string) {

    const invoices = await Invoice.find({ userId });

    const totalRevenue = invoices
      .filter((i) => i.status === "paid")
      .reduce((sum, i) => sum + i.grandTotal, 0);

    const paidCount = invoices.filter(
      (i) => i.status === "paid"
    ).length;

    const pendingAmt = invoices
      .filter((i) => i.status === "pending")
      .reduce((sum, i) => sum + i.grandTotal, 0);

    const pendingCount = invoices.filter(
      (i) => i.status === "pending"
    ).length;

    const overdueCount = invoices.filter(
      (i) => i.status === "overdue"
    ).length;

    const draftCount = invoices.filter(
      (i) => i.status === "draft"
    ).length;

    const recent = await Invoice.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10);

    return {
      stats: {
        totalRevenue,
        paidCount,
        pendingAmt,
        pendingCount,
        overdueCount,
        draftCount,
      },
      recent,
    };
  }
}

export const invoiceService = new InvoiceService();