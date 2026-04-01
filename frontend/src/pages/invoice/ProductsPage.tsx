import { useState, useEffect } from "react";
import { productService } from "../../services/index";
import { Product, UOM_OPTIONS } from "../../types";

// CHANGED: Default 'gstPercent' is now "5" instead of ""
const emptyForm = { code: "", name: "", hsnCode: "9988", uom: "Mtr", defaultRate: "", gstPercent: "5" };

export const ProductsPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    productService.getAll()
      .then(r => setProducts(r.data?.products ?? []))
      .finally(() => setLoading(false));
  }, []);

  const set = (k: keyof typeof emptyForm, v: string) => setForm(p => ({ ...p, [k]: v }));

  const flash = (m: string, isErr = false) => {
    if (isErr) setErr(m); else setMsg(m);
    setTimeout(() => { setErr(""); setMsg(""); }, 3500);
  };

  const loadEdit = (p: Product) => {
    setEditProduct(p);
    setForm({ 
      code: p.code, 
      name: p.name, 
      hsnCode: p.hsnCode, 
      uom: p.uom || "Mtr", 
      defaultRate: String(p.defaultRate), 
      gstPercent: String(p.gstPercent) 
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const clearForm = () => { setEditProduct(null); setForm(emptyForm); };

  const handleSave = async () => {
    if (!form.code.trim()) { flash("Product Code is required", true); return; }
    if (!form.name.trim()) { flash("Product Name is required", true); return; }
    if (!form.hsnCode.trim()) { flash("HSN Code is required", true); return; }
    if (!form.gstPercent) { flash("GST % is required", true); return; }
    
    setSaving(true); setErr("");
    try {
      const payload = {
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        hsnCode: form.hsnCode.trim(),
        uom: form.uom,
        defaultRate: parseFloat(form.defaultRate) || 0,
        gstPercent: parseFloat(form.gstPercent), 
      };
      
      if (editProduct) {
        const r = await productService.update(editProduct._id, payload);
        setProducts(p => p.map(x => x._id === editProduct._id ? r.data!.product : x));
        flash("Product updated successfully!");
      } else {
        const r = await productService.create(payload);
        setProducts(p => [r.data!.product, ...p]);
        flash("Product added successfully!");
      }
      clearForm();
    } catch (e: any) {
      flash(e.response?.data?.message || "Failed to save product", true);
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    setDeleting(id);
    try {
      await productService.delete(id);
      setProducts(p => p.filter(x => x._id !== id));
    } catch { flash("Failed to delete product", true); }
    finally { setDeleting(null); }
  };

  const filtered = products.filter(p =>
    !search ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.code.toLowerCase().includes(search.toLowerCase()) ||
    p.hsnCode.toLowerCase().includes(search.toLowerCase())
  );

  const inputClasses = "block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-white";
  const labelClasses = "block text-sm font-medium text-gray-700 mb-1.5";
  const sectionTitleClasses = "text-xs font-bold text-gray-500 tracking-wider mb-4 border-l-4 border-indigo-500 pl-2 uppercase flex items-center gap-2";

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-8">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Products <span className="text-indigo-600">Master</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">Manage your product & service list · Auto-fills invoice product rows</p>
        </div>
        {editProduct && (
          <button 
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            onClick={clearForm}
          >
            ✕ Cancel Edit
          </button>
        )}
      </div>

      {/* ── Add / Edit Form ── */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden" id="product-form">
        <div className="p-6 border-b border-gray-200 bg-gray-50/50">
          <div className="flex items-center justify-between mb-4">
            <p className={`${sectionTitleClasses} !mb-0`}>
              {editProduct ? `EDITING: ${editProduct.code} — ${editProduct.name}` : "ADD NEW PRODUCT"}
            </p>
            {editProduct && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                Editing mode
              </span>
            )}
          </div>

          {msg && <div className="mb-6 p-4 text-sm text-green-700 bg-green-100 border border-green-200 rounded-lg">{msg}</div>}
          {err && <div className="mb-6 p-4 text-sm text-red-700 bg-red-100 border border-red-200 rounded-lg">{err}</div>}

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className={labelClasses}>
                  Product Code <span className="text-red-500">*</span>
                </label>
                <input
                  className={`${inputClasses} uppercase`}
                  value={form.code}
                  onChange={e => {
                    const val = e.target.value.toUpperCase();
                    setForm(prev => ({
                      ...prev,
                      code: val,
                      name: val ? `Design No. ${val}` : ""
                    }));
                  }}
                  placeholder="E.G. 300"
                  autoFocus={!editProduct}
                />
              </div>
              <div>
                <label className={labelClasses}>Product Name <span className="text-red-500">*</span></label>
                <input
                  className={inputClasses}
                  value={form.name}
                  onChange={e => set("name", e.target.value)}
                  placeholder="Product / service name"
                />
              </div>
              <div>
                <label className={labelClasses}>HSN Code <span className="text-red-500">*</span></label>
                <input
                  className={inputClasses}
                  value={form.hsnCode}
                  onChange={e => set("hsnCode", e.target.value)}
                  placeholder="e.g. 9983"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className={labelClasses}>UOM (Unit of Measure)</label>
                <select 
                  className={inputClasses}
                  value={form.uom} 
                  onChange={e => set("uom", e.target.value)}
                >
                  {UOM_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClasses}>Default Rate (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClasses}
                  value={form.defaultRate}
                  onChange={e => set("defaultRate", e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className={labelClasses}>GST % <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClasses}
                  value={form.gstPercent}
                  onChange={e => set("gstPercent", e.target.value)}
                  placeholder="e.g. 5"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-end gap-4">
          <button 
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            onClick={clearForm}
          >
            Clear
          </button>
          <button 
            className="flex justify-center items-center min-w-[140px] px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            onClick={handleSave} 
            disabled={saving}
          >
            {saving
              ? <><span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2" /> Saving…</>
              : editProduct ? "Update Product" : "Save Product"}
          </button>
        </div>
      </div>

      {/* ── All Products Table ── */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-50/50">
          <div>
            <p className={`${sectionTitleClasses} !mb-1`}>ALL PRODUCTS</p>
            <p className="text-xs text-gray-500 font-medium tracking-wide">
              {products.length} {products.length === 1 ? "product" : "products"} total
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </div>
            <input
              className="block w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-white"
              placeholder="Search by name, code or HSN…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 tracking-wider">CODE</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 tracking-wider">PRODUCT NAME</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 tracking-wider">HSN CODE</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 tracking-wider">UOM</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 tracking-wider">DEFAULT RATE</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 tracking-wider">GST %</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 tracking-wider">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-sm text-gray-500">
                      {search ? `No products match "${search}"` : "No products yet · Click + Add New Product to get started"}
                    </td>
                  </tr>
                ) : filtered.map(p => (
                  <tr key={p._id} className={`hover:bg-gray-50 transition-colors ${editProduct?._id === p._id ? "bg-indigo-50/50" : ""}`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">{p.code}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap max-w-[250px] truncate">
                      <span className="text-sm font-medium text-gray-900">{p.name}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-600 tracking-wide">{p.hsnCode}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {p.uom ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100">{p.uom}</span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">₹{p.defaultRate.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">{p.gstPercent}%</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          className="text-gray-400 hover:text-indigo-600 transition-colors p-1"
                          title="Edit product"
                          onClick={() => loadEdit(p)}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                          </svg>
                        </button>
                        <button
                          className="text-gray-400 hover:text-red-600 transition-colors p-1 disabled:opacity-50"
                          title="Delete product"
                          onClick={() => handleDelete(p._id)}
                          disabled={deleting === p._id}
                        >
                          {deleting === p._id
                            ? <span className="animate-spin inline-block w-[18px] h-[18px] border-2 border-current border-t-transparent rounded-full" />
                            : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6"/>
                                <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                                <path d="M10 11v6M14 11v6"/>
                                <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
                              </svg>
                          }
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