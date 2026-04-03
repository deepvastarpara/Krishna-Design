export interface InvoiceItemInput {
  qty: number;
  rate: number;
  discPercent?: number;
  gstPercent: number;
}

export interface CalculatedInvoiceItem {
  qty: number;
  rate: number;

  grossAmt: number;

  discPercent: number;
  discAmt: number;

  taxableValue: number;

  gstPercent: number;

  sgstPercent: number;
  cgstPercent: number;
  igstPercent: number;

  sgstAmt: number;
  cgstAmt: number;
  igstAmt: number;

  beforeTax: number;
  afterTax: number;
  totalAmt: number;
}

export interface InvoiceTotals {
  subtotal: number;
  totalDiscount: number;
  beforeTaxTotal: number;
  totalSgst: number;
  totalCgst: number;
  totalIgst: number;
  totalGst: number;
  grandTotal: number;
}

export function calculateInvoice(
  items: InvoiceItemInput[],
  sameState: boolean
): { items: CalculatedInvoiceItem[]; totals: InvoiceTotals } {
  const calculatedItems: CalculatedInvoiceItem[] = [];

  let subtotal = 0;
  let totalDiscount = 0;
  let beforeTaxTotal = 0;
  let totalSgst = 0;
  let totalCgst = 0;
  let totalIgst = 0;

  for (const item of items) {
    const qty = item.qty;
    const rate = item.rate;
    // FIX: default discPercent is 0, not 5 — no surprise discounts
    const discPercent = item.discPercent ?? 0;

    const grossAmt = +(qty * rate).toFixed(2);
    const discAmt = +((grossAmt * discPercent) / 100).toFixed(2);
    const taxableValue = +(grossAmt - discAmt).toFixed(2);

    const halfGST = item.gstPercent / 2;

    const sgstPercent = sameState ? halfGST : 0;
    const cgstPercent = sameState ? halfGST : 0;
    const igstPercent = sameState ? 0 : item.gstPercent;

    const sgstAmt = sameState
      ? +((taxableValue * sgstPercent) / 100).toFixed(2)
      : 0;
    const cgstAmt = sameState
      ? +((taxableValue * cgstPercent) / 100).toFixed(2)
      : 0;
    const igstAmt = !sameState
      ? +((taxableValue * igstPercent) / 100).toFixed(2)
      : 0;

    const afterTax = +(sgstAmt + cgstAmt + igstAmt).toFixed(2);
    const totalAmt = +(taxableValue + afterTax).toFixed(2);

    subtotal += grossAmt;
    totalDiscount += discAmt;
    beforeTaxTotal += taxableValue;
    totalSgst += sgstAmt;
    totalCgst += cgstAmt;
    totalIgst += igstAmt;

    calculatedItems.push({
      qty,
      rate,
      grossAmt,
      discPercent,
      discAmt,
      taxableValue,
      gstPercent: item.gstPercent,
      sgstPercent,
      cgstPercent,
      igstPercent,
      sgstAmt,
      cgstAmt,
      igstAmt,
      beforeTax: taxableValue,
      afterTax,
      totalAmt,
    });
  }

  const totalGst = +(totalSgst + totalCgst + totalIgst).toFixed(2);
  const grandTotal = +(beforeTaxTotal + totalGst).toFixed(2);

  // FIX: round all accumulated totals — prevents floating-point drift on large invoices
  const totals: InvoiceTotals = {
    subtotal: +subtotal.toFixed(2),
    totalDiscount: +totalDiscount.toFixed(2),
    beforeTaxTotal: +beforeTaxTotal.toFixed(2),
    totalSgst: +totalSgst.toFixed(2),
    totalCgst: +totalCgst.toFixed(2),
    totalIgst: +totalIgst.toFixed(2),
    totalGst,
    grandTotal,
  };

  return { items: calculatedItems, totals };
}
