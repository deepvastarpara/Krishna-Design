import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { partyService, productService, invoiceService } from "../../services/index";
import { Party, Product, InvoiceItem, InvoiceStatus } from "../../types";
import { AddPartyModal } from "../../components/AddPartyModal";

const emptyItem = (): InvoiceItem => ({
  productCode: "",
  productName: "",
  hsnCode: "",
  uom: "",

  qty: 0,
  rate: 0,

  grossAmt: 0, // This represents 'Amount'

  discAmt: 0,
  discPercent: 5, // Default discount set to 5%

  taxableValue: 0,

  gstPercent: 18,

  sgstPercent: 9,
  cgstPercent: 9,
  igstPercent: 0,

  sgstAmt: 0,
  cgstAmt: 0,
  igstAmt: 0,

  beforeTax: 0,
  afterTax: 0,
  totalAmt: 0,
});

const calcItem = (item: InvoiceItem): InvoiceItem => {
  // Amount
  const amount = item.qty * item.rate;
  // Less: Discount (%)
  const discAmt = (amount * item.discPercent) / 100;
  // Taxable Value
  const taxableValue = amount - discAmt;
  
  // Calculate SGST and CGST equally (half of total GST) 
  // Assuming intra-state as default to match your image structure
  const halfGst = item.gstPercent / 2;
  const sgstAmt = (taxableValue * halfGst) / 100;
  const cgstAmt = (taxableValue * halfGst) / 100;
  const igstAmt = 0; // Keeping IGST 0 as shown in your photo

  const totalAmt = taxableValue + sgstAmt + cgstAmt + igstAmt;

  return { 
    ...item, 
    grossAmt: amount, 
    discAmt, 
    taxableValue, 
    sgstAmt, 
    cgstAmt, 
    igstAmt, 
    totalAmt,
    beforeTax: taxableValue, // Stored for bottom grand total calc
    afterTax: sgstAmt + cgstAmt + igstAmt // Stored for bottom grand total calc
  };
};

export const CreateInvoicePage = () => {
  const navigate = useNavigate();
  const [parties, setParties] = useState<Party[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [showAddParty, setShowAddParty] = useState(false);

  // Invoice header fields
  const [billDate, setBillDate] = useState(new Date().toISOString().slice(0, 10));
  const [challanNo, setChallanNo] = useState("");
  const [notes, setNotes] = useState("");

  // Party selection
  const [partySearch, setPartySearch] = useState("");
  const [showPartyDropdown, setShowPartyDropdown] = useState(false);
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const partyRef = useRef<HTMLDivElement>(null);

  // Items
  const [items, setItems] = useState<InvoiceItem[]>([emptyItem()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    partyService.getAll().then(r => setParties(r.data?.parties ?? []));
    productService.getAll().then(r => setProducts(r.data?.products ?? []));
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (partyRef.current && !partyRef.current.contains(e.target as Node))
        setShowPartyDropdown(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filteredParties = parties.filter(p =>
    !partySearch ||
    p.name.toLowerCase().includes(partySearch.toLowerCase()) ||
    p.code.toLowerCase().includes(partySearch.toLowerCase())
  );

  const selectParty = (p: Party) => {
    setSelectedParty(p);
    setPartySearch(p.code);
    setShowPartyDropdown(false);
  };

  const clearParty = () => { setSelectedParty(null); setPartySearch(""); };

  // Item handlers
  const updateItem = (idx: number, field: keyof InvoiceItem, value: any) => {
    setItems(prev => {
      const next = [...prev];
      next[idx] = calcItem({ ...next[idx], [field]: value });
      return next;
    });
  };

  const selectProductForItem = (idx: number, product: Product) => {
    setItems(prev => {
      const next = [...prev];
      next[idx] = calcItem({
        ...next[idx],
        productCode: product.code,
        productName: product.name,
        hsnCode: product.hsnCode,
        uom: product.uom,
        rate: product.defaultRate, // Pre-fills, but user can edit
        gstPercent: product.gstPercent,
      });
      return next;
    });
  };

  const clearProductForItem = (idx: number) => {
    setItems(prev => {
      const next = [...prev];
      next[idx] = calcItem({
        ...next[idx],
        productCode: "",
        productName: "",
        hsnCode: "",
        uom: "",
        rate: 0,
        gstPercent: 0,
      });
      return next;
    });
  };

  const addItem = () => setItems(p => [...p, emptyItem()]);
  const removeItem = (idx: number) => setItems(p => p.filter((_, i) => i !== idx));

  // Totals
  const subtotal = items.reduce((s, i) => s + i.grossAmt, 0);
  const totalDiscount = items.reduce((s, i) => s + i.discAmt, 0);
  const beforeTaxTotal = items.reduce((s, i) => s + i.taxableValue, 0);
  const totalGst = items.reduce((s, i) => s + i.sgstAmt + i.cgstAmt + i.igstAmt, 0);
  const grandTotal = items.reduce((s, i) => s + i.totalAmt, 0);

  const handleSave = async (saveStatus: InvoiceStatus) => {
    if (!selectedParty) { setError("Please select a party first."); return; }
    if (items.some(i => !i.productCode)) { setError("Please select a valid product for all rows."); return; }
    if (items.some(i => i.qty <= 0)) { setError("Quantity must be greater than 0 for all products."); return; }
    
    setSaving(true); setError("");
    try {
      await invoiceService.create({
        billDate: new Date(billDate).toISOString(),
        challanNo,
        partyId: selectedParty._id,
        partyCode: selectedParty.code,
        partyName: selectedParty.name,
        partyAddress: selectedParty.address,
        partyState: selectedParty.state,
        partyGstNo: selectedParty.gstNo,
        partyPanNo: selectedParty.panNo,
        partyContactNo: selectedParty.contactNo,
        items,
        subtotal, totalDiscount, beforeTaxTotal, totalGst, grandTotal,
        notes,
        status: saveStatus,
      });
      navigate("/invoices");
    } catch (e: any) {
      setError(e.response?.data?.message || "Failed to create invoice");
    } finally {
      setSaving(false);
    }
  };

  const inputClasses = "block w-full px-2 py-1.5 border border-gray-300 rounded-md shadow-sm text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors";
  const disabledInputClasses = "block w-full px-2 py-1.5 border border-gray-200 rounded-md shadow-sm text-sm text-gray-500 bg-gray-50 cursor-not-allowed";
  const labelClasses = "block text-sm font-medium text-gray-700 mb-1.5";
  const sectionTitleClasses = "text-xs font-bold text-gray-500 tracking-wider mb-4 border-l-4 border-indigo-500 pl-2";

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Create <span className="text-indigo-600">Invoice</span>
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Fill in the details below · Fields marked <span className="text-red-500">*</span> are required
        </p>
      </div>

      {error && (
        <div className="p-4 text-sm text-red-700 bg-red-100 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      {/* Form Container */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* Invoice Details */}
        <div className="p-6 border-b border-gray-200 bg-gray-50/50">
          <p className={sectionTitleClasses}>INVOICE DETAILS</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className={labelClasses}>
                Bill No. <span className="text-red-500">*</span>
                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-blue-100 text-blue-800">Auto</span>
              </label>
              <input value="Auto-generated on save" disabled className={disabledInputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Bill Date <span className="text-red-500">*</span></label>
              <input type="date" className={inputClasses} value={billDate} onChange={e => setBillDate(e.target.value)} />
            </div>
            <div>
              <label className={labelClasses}>Challan No.</label>
              <input className={inputClasses} value={challanNo} onChange={e => setChallanNo(e.target.value)} placeholder="e.g. CH-2024-001" />
            </div>
          </div>
        </div>

        {/* Party Details */}
        <div className="p-6 border-b border-gray-200">
          <p className={sectionTitleClasses}>PARTY DETAILS</p>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div ref={partyRef}>
                <label className={labelClasses}>Party Code <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input
                    className={`${inputClasses} pr-8`}
                    value={partySearch}
                    onChange={e => { setPartySearch(e.target.value); setShowPartyDropdown(true); setSelectedParty(null); }}
                    onFocus={() => setShowPartyDropdown(true)}
                    placeholder="Search by code or name…"
                  />
                  {partySearch && (
                    <button 
                      className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                      onClick={clearParty}
                    >✕</button>
                  )}
                  {showPartyDropdown && filteredParties.length > 0 && (
                    <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                      {filteredParties.map(p => (
                        <div 
                          key={p._id} 
                          className="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-indigo-50 hover:text-indigo-900 text-gray-900 flex items-center gap-2"
                          onClick={() => selectParty(p)}
                        >
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 shrink-0 border border-gray-200">{p.code}</span>
                          <span className="truncate">{p.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label className={labelClasses}>Party Name <span className="text-red-500">*</span></label>
                <input value={selectedParty?.name ?? ""} disabled placeholder="Auto-filled on selection" className={disabledInputClasses} />
              </div>
            </div>
            
            <div>
              <label className={labelClasses}>Address <span className="text-red-500">*</span></label>
              <input value={selectedParty?.address ?? ""} disabled placeholder="Auto-filled" className={disabledInputClasses} />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className={labelClasses}>State <span className="text-red-500">*</span></label>
                <input value={selectedParty?.state ?? ""} disabled placeholder="Auto-filled" className={disabledInputClasses} />
              </div>
              <div>
                <label className={labelClasses}>GST No. <span className="text-red-500">*</span></label>
                <input value={selectedParty?.gstNo ?? ""} disabled placeholder="Auto-filled" className={disabledInputClasses} />
              </div>
              <div>
                <label className={labelClasses}>PAN No.</label>
                <input value={selectedParty?.panNo ?? ""} disabled placeholder="Auto-filled" className={disabledInputClasses} />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
              <div>
                <label className={labelClasses}>Contact No.</label>
                <input value={selectedParty?.contactNo ?? ""} disabled placeholder="Auto-filled" className={disabledInputClasses} />
              </div>
              <div>
                <button 
                  className="px-4 py-2 border border-indigo-600 text-indigo-600 hover:bg-indigo-50 rounded-md text-sm font-medium transition-colors"
                  onClick={() => setShowAddParty(true)}
                >
                  + Add New Party
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details - Updated Layout */}
        <div className="p-6 border-b border-gray-200 overflow-x-auto">
          <p className={sectionTitleClasses}>PRODUCT DETAILS</p>
          <div className="min-w-[1400px]">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="py-3 px-2 text-xs font-semibold text-gray-500 uppercase w-12">Sr. No.</th>
                  <th className="py-3 px-2 text-xs font-semibold text-gray-500 uppercase w-64">Name of Product / Service</th>
                  <th className="py-3 px-2 text-xs font-semibold text-gray-500 uppercase w-24">HSN Code</th>
                  <th className="py-3 px-2 text-xs font-semibold text-gray-500 uppercase w-20">UOM</th>
                  <th className="py-3 px-2 text-xs font-semibold text-gray-500 uppercase w-20">Qty</th>
                  <th className="py-3 px-2 text-xs font-semibold text-gray-500 uppercase w-24">Rate</th>
                  <th className="py-3 px-2 text-xs font-semibold text-gray-500 uppercase w-28 text-right">Amount</th>
                  <th className="py-3 px-2 text-xs font-semibold text-gray-500 uppercase w-24">Less: Disc (%)</th>
                  <th className="py-3 px-2 text-xs font-semibold text-gray-500 uppercase w-28 text-right">Taxable Value</th>
                  <th className="py-3 px-2 text-xs font-semibold text-gray-500 uppercase w-20">GST Rate (%)</th>
                  <th className="py-3 px-2 text-xs font-semibold text-gray-500 uppercase w-24 text-right">SGST Amount</th>
                  <th className="py-3 px-2 text-xs font-semibold text-gray-500 uppercase w-24 text-right">CGST Amount</th>
                  <th className="py-3 px-2 text-xs font-semibold text-gray-500 uppercase w-24 text-right">IGST Amount</th>
                  <th className="py-3 px-2 text-xs font-bold text-gray-900 uppercase w-28 text-right">Total Amt</th>
                  <th className="py-3 w-8"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50">
                    <td className="py-2 px-2 text-sm text-gray-500 font-medium">{idx + 1}</td>
                    
                    {/* Name of Product / Service (Select Dropdown) */}
                    <td className="py-2 px-2">
                      <select
                        className={inputClasses}
                        value={item.productCode}
                        onChange={e => {
                          const prod = products.find(p => p.code === e.target.value);
                          if (prod) {
                            selectProductForItem(idx, prod);
                          } else {
                            clearProductForItem(idx);
                          }
                        }}
                      >
                        <option value="">Select Product…</option>
                        {products.map(p => <option key={p._id} value={p.code}>{p.code} - {p.name}</option>)}
                      </select>
                    </td>
                    
                    {/* Read-only Auto-filled Fields */}
                    <td className="py-2 px-2"><input className={disabledInputClasses} value={item.hsnCode} disabled placeholder="HSN" /></td>
                    <td className="py-2 px-2"><input className={disabledInputClasses} value={item.uom} disabled placeholder="UOM" /></td>
                    
                    {/* Editable Qty & Rate */}
                    <td className="py-2 px-2"><input type="number" min="0" className={inputClasses} value={item.qty || ""} onChange={e => updateItem(idx, "qty", parseFloat(e.target.value) || 0)} placeholder="0" /></td>
                    <td className="py-2 px-2"><input type="number" min="0" className={inputClasses} value={item.rate || ""} onChange={e => updateItem(idx, "rate", parseFloat(e.target.value) || 0)} placeholder="0.00" /></td>
                    
                    {/* Amount */}
                    <td className="py-2 px-2 text-right text-sm font-medium text-gray-600">₹{item.grossAmt.toFixed(2)}</td>
                    
                    {/* Editable Discount % */}
                    <td className="py-2 px-2"><input type="number" min="0" max="100" className={inputClasses} value={item.discPercent === 0 ? "" : item.discPercent} onChange={e => updateItem(idx, "discPercent", parseFloat(e.target.value) || 0)} placeholder="0" /></td>
                    
                    {/* Taxable Value */}
                    <td className="py-2 px-2 text-right text-sm font-medium text-gray-800">₹{item.taxableValue.toFixed(2)}</td>

                    {/* GST % */}
                    <td className="py-2 px-2"><input className={disabledInputClasses} value={item.gstPercent ? `${item.gstPercent}%` : ""} disabled placeholder="GST" /></td>
                    
                    {/* SGST / CGST / IGST */}
                    <td className="py-2 px-2 text-right text-sm font-medium text-gray-500">{item.sgstAmt > 0 ? `₹${item.sgstAmt.toFixed(2)}` : "—"}</td>
                    <td className="py-2 px-2 text-right text-sm font-medium text-gray-500">{item.cgstAmt > 0 ? `₹${item.cgstAmt.toFixed(2)}` : "—"}</td>
                    <td className="py-2 px-2 text-right text-sm font-medium text-gray-500">{item.igstAmt > 0 ? `₹${item.igstAmt.toFixed(2)}` : "—"}</td>
                    
                    {/* Total */}
                    <td className="py-2 px-2 text-right text-sm font-bold text-gray-900 bg-gray-100 rounded">₹{item.totalAmt.toFixed(2)}</td>
                    
                    {/* Actions */}
                    <td className="py-2 px-2 text-right">
                      {items.length > 1 && (
                        <button 
                          className="text-gray-400 hover:text-red-500 transition-colors p-1" 
                          onClick={() => removeItem(idx)}
                          title="Remove item"
                        >✕</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button 
            className="mt-4 px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors border border-transparent"
            onClick={addItem}
          >
            + Add Product Row
          </button>
        </div>

        {/* Notes + Totals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 divide-y lg:divide-y-0 lg:divide-x divide-gray-200 bg-gray-50/50">
          
          <div className="p-6">
            <p className={sectionTitleClasses}>NOTES</p>
            <textarea
              className={`${inputClasses} resize-none bg-white`}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Any notes or payment terms…"
              rows={5}
            />
          </div>
          
          <div className="p-6 flex flex-col justify-end">
            <div className="space-y-3 max-w-sm ml-auto w-full text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-medium">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Total Discount</span>
                <span className="font-medium text-red-500">-₹{totalDiscount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Taxable Value</span>
                <span className="font-medium">₹{beforeTaxTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Total GST</span>
                <span className="font-medium text-blue-600">₹{totalGst.toFixed(2)}</span>
              </div>
              <div className="pt-3 mt-3 border-t border-gray-200 flex justify-between text-base font-bold text-gray-900">
                <span>Grand Total</span>
                <span className="text-indigo-600">₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
          
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-4 pb-12">
        <button 
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
          onClick={() => navigate("/invoices")}
        >
          Cancel
        </button>
        <button 
          className="px-4 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-md shadow-sm hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:opacity-50"
          onClick={() => handleSave("draft")} 
          disabled={saving}
        >
          Save Draft
        </button>
        <button 
          className="flex justify-center items-center min-w-[140px] px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          onClick={() => handleSave("pending")} 
          disabled={saving}
        >
          {saving ? <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full" /> : "Create Invoice"}
        </button>
      </div>

      {showAddParty && (
        <AddPartyModal
          onClose={() => setShowAddParty(false)}
          onSaved={party => {
            setParties(p => [party, ...p]);
            selectParty(party);
            setShowAddParty(false);
          }}
        />
      )}
    </div>
  );
};