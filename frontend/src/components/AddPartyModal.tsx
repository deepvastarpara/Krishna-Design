import { useState } from "react";
import { partyService } from "../services/index";
import { Party, INDIAN_STATES } from "../types";

interface Props {
  onClose: () => void;
  onSaved: (party: Party) => void;
  editParty?: Party | null;
}

export const AddPartyModal = ({ onClose, onSaved, editParty }: Props) => {
  const [form, setForm] = useState({
    name: editParty?.name ?? "",
    address: editParty?.address ?? "",
    state: editParty?.state ?? "",
    gstNo: editParty?.gstNo ?? "",
    panNo: editParty?.panNo ?? "",
    contactNo: editParty?.contactNo ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const set = (k: keyof typeof form, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.name || !form.address || !form.state || !form.gstNo) {
      setErr("Name, Address, State and GST No. are required"); return;
    }
    setSaving(true); setErr("");
    try {
      let result;
      if (editParty) {
        result = await partyService.update(editParty._id, form);
        onSaved(result.data!.party);
      } else {
        result = await partyService.create(form);
        onSaved(result.data!.party);
      }
    } catch (e: any) {
      setErr(e.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 sm:p-6" 
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl flex flex-col max-h-[90vh]">
        
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {editParty ? "Edit Party" : "Add New Party"}
          </h3>
          <button 
            className="text-gray-400 hover:text-gray-600 transition-colors text-xl leading-none" 
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {err && (
          <div className="mx-6 mt-4 p-4 text-sm text-red-700 bg-red-100 rounded-lg">
            {err}
          </div>
        )}

        <div className="p-6 overflow-y-auto flex flex-col gap-6">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="block text-sm font-medium text-gray-700">
                Party Name <span className="text-red-500">*</span>
              </label>
              <input 
                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                value={form.name} 
                onChange={e => set("name", e.target.value)} 
                placeholder="Full business name" 
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="block text-sm font-medium text-gray-700">
                Contact No.
              </label>
              <input 
                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                value={form.contactNo} 
                onChange={e => set("contactNo", e.target.value)} 
                placeholder="+91 XXXXX XXXXX" 
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="block text-sm font-medium text-gray-700">
              Address <span className="text-red-500">*</span>
            </label>
            <input 
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
              value={form.address} 
              onChange={e => set("address", e.target.value)} 
              placeholder="Full address" 
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="block text-sm font-medium text-gray-700">
                State <span className="text-red-500">*</span>
              </label>
              <select 
                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                value={form.state} 
                onChange={e => set("state", e.target.value)}
              >
                <option value="">Select State</option>
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="block text-sm font-medium text-gray-700">
                GST No. <span className="text-red-500">*</span>
              </label>
              <input 
                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors uppercase"
                value={form.gstNo} 
                onChange={e => set("gstNo", e.target.value.toUpperCase())} 
                placeholder="24XXXXX1234Z1XX" 
                maxLength={15} 
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="block text-sm font-medium text-gray-700">
                PAN No.
              </label>
              <input 
                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors uppercase"
                value={form.panNo} 
                onChange={e => set("panNo", e.target.value.toUpperCase())} 
                placeholder="XXXXX1234X" 
                maxLength={10} 
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-6 mt-2 border-t border-gray-200">
            <button 
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors" 
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              className="flex justify-center items-center min-w-[100px] px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors" 
              onClick={handleSave} 
              disabled={saving}
            >
              {saving ? <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full" /> : "Save Party"}
            </button>
          </div>
          
        </div>
      </div>
    </div>
  );
};