import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { invoiceService } from "../../services/index";
import { DashboardData } from "../../types";

const fmt = (n: number) => {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString("en-IN")}`;
};

const DONUT_COLORS = ["#4ade80", "#f59e0b", "#f87171", "#60a5fa"];

const StatusBadge = ({ status }: { status: string }) => {
  const colors: Record<string, string> = {
    paid: "bg-green-100 text-green-800",
    pending: "bg-amber-100 text-amber-800",
    overdue: "bg-red-100 text-red-800",
    draft: "bg-gray-100 text-gray-800",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${colors[status.toLowerCase()] || colors.draft}`}>
      {status}
    </span>
  );
};

export const DashboardPage = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    invoiceService.getDashboard().then(res => {
      if (res.data) setData(res.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[500px]">
      <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
    </div>
  );

  const stats = data?.stats;
  const recent = data?.recent ?? [];

  // Prepare bar chart data (last 6 months)
  const barData = Object.entries(data?.monthlyRevenue ?? {})
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([key, val]) => ({
      month: new Date(key + "-01").toLocaleString("en", { month: "short" }),
      revenue: val,
    }));

  // Trend chart data
  const allMonths = [...new Set([
    ...Object.keys(data?.trends?.created ?? {}),
    ...Object.keys(data?.trends?.paid ?? {}),
  ])].sort().slice(-8);
  const trendData = allMonths.map(m => ({
    month: new Date(m + "-01").toLocaleString("en", { month: "short" }),
    created: data?.trends?.created?.[m] ?? 0,
    paid: data?.trends?.paid?.[m] ?? 0,
  }));

  // Donut data
  const sb = data?.statusBreakdown ?? { paid: 0, pending: 0, overdue: 0, draft: 0 };
  const donutData = [
    { name: `Paid – ${sb.paid}`, value: sb.paid },
    { name: `Pending – ${sb.pending}`, value: sb.pending },
    { name: `Overdue – ${sb.overdue}`, value: sb.overdue },
    { name: `Draft – ${sb.draft}`, value: sb.draft },
  ].filter(d => d.value > 0);

  const filtered = recent.filter(
    inv => !search || inv.billNo.toLowerCase().includes(search.toLowerCase()) ||
      inv.partyName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Invoice <span className="text-indigo-600">Gen</span>
          </h1>
        </div>
        <button 
          className="flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
          onClick={() => navigate("/invoices/new")}
        >
          + Create Invoice
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 border-b-4 border-b-amber-500">
          <p className="text-xs font-semibold text-gray-500 tracking-wider mb-1">TOTAL REVENUE</p>
          <p className="text-2xl font-bold text-gray-900 mb-1">{fmt(stats?.totalRevenue ?? 0)}</p>
          <p className="text-xs font-medium text-green-600">↑ from paid invoices</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 border-b-4 border-b-green-400">
          <p className="text-xs font-semibold text-gray-500 tracking-wider mb-1">PAID INVOICES</p>
          <p className="text-2xl font-bold text-gray-900 mb-1">{stats?.paidCount ?? 0}</p>
          <p className="text-xs font-medium text-green-600">↑ total paid</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 border-b-4 border-b-blue-400">
          <p className="text-xs font-semibold text-gray-500 tracking-wider mb-1">PENDING</p>
          <p className="text-2xl font-bold text-gray-900 mb-1">{fmt(stats?.pendingAmt ?? 0)}</p>
          <p className="text-xs font-medium text-amber-500">{stats?.pendingCount ?? 0} invoices pending</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 border-b-4 border-b-red-400">
          <p className="text-xs font-semibold text-gray-500 tracking-wider mb-1">OVERDUE</p>
          <p className="text-2xl font-bold text-gray-900 mb-1">{stats?.overdueCount ?? 0}</p>
          <p className="text-xs font-medium text-red-500">↑ needs attention</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Monthly Revenue Bar */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
          <div className="mb-4">
            <p className="text-base font-semibold text-gray-900">Monthly Revenue</p>
            <p className="text-xs text-gray-500">Last 6 months</p>
          </div>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
                <Tooltip formatter={(v: any) => [`₹${Number(v).toLocaleString("en-IN")}`, "Revenue"]} contentStyle={{ background: "#1f2937", border: "none", borderRadius: 8, color: "#f9fafb" }} itemStyle={{ color: "#f9fafb" }} />
                <Bar dataKey="revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Invoice Trends Line */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
          <div className="mb-4">
            <p className="text-base font-semibold text-gray-900">Invoice Trends</p>
            <p className="text-xs text-gray-500">Created vs Paid</p>
          </div>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#1f2937", border: "none", borderRadius: 8, color: "#f9fafb" }} itemStyle={{ color: "#f9fafb" }} />
                <Legend wrapperStyle={{ fontSize: 12, color: "#6b7280" }} />
                <Line type="monotone" dataKey="created" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} name="Created" />
                <Line type="monotone" dataKey="paid" stroke="#4ade80" strokeWidth={2} dot={{ r: 3 }} name="Paid" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Invoice Status Donut */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 flex flex-col">
          <div className="mb-4">
            <p className="text-base font-semibold text-gray-900">Invoice Status</p>
            <p className="text-xs text-gray-500">Current breakdown</p>
          </div>
          <div className="flex-1 flex items-center justify-center">
            {donutData.length > 0 ? (
              <div className="flex items-center w-full justify-between">
                <div className="w-[140px] h-[140px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={donutData} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={3} dataKey="value">
                        {donutData.map((_, i) => <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: "#1f2937", border: "none", borderRadius: 8, color: "#f9fafb" }} itemStyle={{ color: "#f9fafb" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-col gap-2">
                  {donutData.map((d, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-gray-600">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                      <span className="truncate">{d.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-sm text-gray-400">No invoices yet</div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Invoices */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        
        <div className="p-5 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <p className="text-base font-semibold text-gray-900">Recent Invoices</p>
            <p className="text-xs text-gray-500">All invoices · {new Date().toLocaleString("en", { month: "long", year: "numeric" })}</p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </div>
              <input 
                className="block w-full pl-9 pr-3 py-1.5 border border-gray-300 rounded-md text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Search invoices…" 
                value={search} 
                onChange={e => setSearch(e.target.value)} 
              />
            </div>
            <button 
              className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shrink-0 transition-colors"
              onClick={() => navigate("/invoices")}
            >
              View All
            </button>
          </div>
        </div>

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
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-500">
                    No invoices found
                  </td>
                </tr>
              ) : (
                filtered.map(inv => (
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
                      <StatusBadge status={inv.status} />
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
                          onClick={async () => {
                            if (confirm("Delete this invoice?")) {
                              await invoiceService.delete(inv._id);
                              setData(d => d ? { ...d, recent: d.recent.filter(i => i._id !== inv._id) } : d);
                            }
                          }}
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};