import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { invoiceService } from "../../services/index";
import { Invoice, InvoiceStatus } from "../../types";

const TABS: { label: string; value: string }[] = [
  { label: "All", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Pending", value: "pending" },
  { label: "Overdue", value: "overdue" },
  { label: "Draft", value: "draft" },
];

const statusColors: Record<string, string> = {
  draft: "bg-gray-100 text-gray-800 focus:ring-gray-500",
  pending: "bg-amber-100 text-amber-800 focus:ring-amber-500",
  paid: "bg-green-100 text-green-800 focus:ring-green-500",
  overdue: "bg-red-100 text-red-800 focus:ring-red-500",
};

export const InvoicesPage = () => {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    invoiceService.getAll(tab === "all" ? undefined : tab)
      .then(r => setInvoices(r.data?.invoices ?? []))
      .finally(() => setLoading(false));
  }, [tab]);

  const filtered = invoices.filter(inv =>
    !search ||
    inv.billNo.toLowerCase().includes(search.toLowerCase()) ||
    inv.partyName.toLowerCase().includes(search.toLowerCase())
  );

  const handleStatusChange = async (id: string, status: InvoiceStatus) => {
    await invoiceService.updateStatus(id, status);
    setInvoices(prev => prev.map(i => i._id === id ? { ...i, status } : i));
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this invoice?")) return;
    await invoiceService.delete(id);
    setInvoices(prev => prev.filter(i => i._id !== id));
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            All <span className="text-indigo-600">Invoices</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">{invoices.length} invoices total</p>
        </div>
        <button 
          className="flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
          onClick={() => navigate("/invoices/new")}
        >
          + Create Invoice
        </button>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg overflow-x-auto w-full sm:w-auto">
          {TABS.map(t => (
            <button 
              key={t.value} 
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === t.value 
                  ? "bg-white shadow-sm text-indigo-600" 
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`} 
              onClick={() => setTab(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <input 
            className="block w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Search invoices…" 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 tracking-wider">INVOICE #</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 tracking-wider">CLIENT</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 tracking-wider">DATE</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 tracking-wider">AMOUNT</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 tracking-wider">STATUS</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 tracking-wider">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-sm text-gray-500">
                      No invoices found
                    </td>
                  </tr>
                ) : filtered.map(inv => (
                  <tr key={inv._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">{inv.billNo}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-900">{inv.partyName || "—"}</span>
                        {inv.partyCode && <span className="text-xs text-gray-500">{inv.partyCode}</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(inv.billDate).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ₹{inv.grandTotal.toLocaleString("en-IN")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        className={`pl-3 pr-8 py-1 text-xs font-medium rounded-full border-transparent focus:ring-2 focus:ring-offset-1 transition-colors capitalize cursor-pointer ${statusColors[inv.status] || statusColors.draft}`}
                        value={inv.status}
                        onChange={e => handleStatusChange(inv._id, e.target.value as InvoiceStatus)}
                      >
                        <option value="draft">Draft</option>
                        <option value="pending">Pending</option>
                        <option value="paid">Paid</option>
                        <option value="overdue">Overdue</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          className="text-gray-400 hover:text-indigo-600 transition-colors p-1"
                          title="View" 
                          onClick={() => navigate(`/invoices/${inv._id}`)}
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                        </button>
                        <button 
                          className="text-gray-400 hover:text-red-600 transition-colors p-1"
                          title="Delete" 
                          onClick={() => handleDelete(inv._id)}
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};