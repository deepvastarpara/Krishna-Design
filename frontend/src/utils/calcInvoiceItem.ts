import { InvoiceItem } from "../types";

export const calcItem = (item: InvoiceItem, sameState: boolean): InvoiceItem => {

  const grossAmt = +(item.qty * item.rate).toFixed(2)

  const discAmt = +item.discAmt.toFixed(2)

  const discPercent =
    grossAmt > 0 ? +((discAmt / grossAmt) * 100).toFixed(2) : 0

  const taxableValue = +(grossAmt - discAmt).toFixed(2)

  const halfGST = item.gstPercent / 2

  const sgstPercent = sameState ? halfGST : 0
  const cgstPercent = sameState ? halfGST : 0
  const igstPercent = sameState ? 0 : item.gstPercent

  const sgstAmt = sameState
    ? +((taxableValue * sgstPercent) / 100).toFixed(2)
    : 0

  const cgstAmt = sameState
    ? +((taxableValue * cgstPercent) / 100).toFixed(2)
    : 0

  const igstAmt = !sameState
    ? +((taxableValue * igstPercent) / 100).toFixed(2)
    : 0

  const afterTax = +(sgstAmt + cgstAmt + igstAmt).toFixed(2)

  const totalAmt = +(taxableValue + afterTax).toFixed(2)

  return {
    ...item,
    grossAmt,
    discAmt,
    discPercent,
    taxableValue,
    sgstPercent,
    cgstPercent,
    igstPercent,
    sgstAmt,
    cgstAmt,
    igstAmt,
    beforeTax: taxableValue,
    afterTax,
    totalAmt
  }
}