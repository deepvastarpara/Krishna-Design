import { useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { userService } from "../services/index";
import { User } from "../types";

interface Props { onClose: () => void; }

type Tab = "profile" | "company" | "password";

export const SettingsModal = ({ onClose }: Props) => {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState<Tab>("profile");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  // Profile form
  const [profile, setProfile] = useState({
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
    email: user?.email ?? "",
  });

  // Company form
  const [company, setCompany] = useState({
    name: user?.company?.name ?? "",
    logo: user?.company?.logo ?? "",
    address: user?.company?.address ?? "",
    gstin: user?.company?.gstin ?? "",
    phone: user?.company?.phone ?? "",
    invoicePrefix: user?.company?.invoicePrefix ?? "INV",
  });

  // Password form
  const [pwd, setPwd] = useState({ currentPassword: "", newPassword: "", confirm: "" });

  const flash = (m: string, isErr = false) => {
    if (isErr) setErr(m); else setMsg(m);
    setTimeout(() => { setMsg(""); setErr(""); }, 3000);
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500 * 1024) { flash("Logo must be under 500KB", true); return; }
    const reader = new FileReader();
    reader.onload = () => setCompany(c => ({ ...c, logo: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const saveProfile = async () => {
    setSaving(true); setErr("");
    try {
      const res = await userService.updateProfile(profile);
      updateUser(res.data!.user as User);
      flash("Profile updated!");
    } catch (e: any) { flash(e.response?.data?.message || "Failed", true); }
    finally { setSaving(false); }
  };

  const saveCompany = async () => {
    setSaving(true); setErr("");
    try {
      const res = await userService.updateCompany(company);
      updateUser(res.data!.user as User);
      flash("Company updated!");
    } catch (e: any) { flash(e.response?.data?.message || "Failed", true); }
    finally { setSaving(false); }
  };

  const savePassword = async () => {
    if (pwd.newPassword !== pwd.confirm) { flash("Passwords don't match", true); return; }
    if (pwd.newPassword.length < 8) { flash("Min 8 characters", true); return; }
    setSaving(true); setErr("");
    try {
      await userService.changePassword({ currentPassword: pwd.currentPassword, newPassword: pwd.newPassword });
      flash("Password changed!");
      setPwd({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (e: any) { flash(e.response?.data?.message || "Failed", true); }
    finally { setSaving(false); }
  };

  const inputClasses = "appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors";
  const labelClasses = "block text-sm font-medium text-gray-700";
  const btnClasses = "w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-h-[38px]";

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 sm:p-6" 
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Settings</h2>
          <button className="text-gray-400 hover:text-gray-600 transition-colors text-2xl leading-none" onClick={onClose}>✕</button>
        </div>

        <div className="flex border-b border-gray-200 px-6 gap-6 overflow-x-auto">
          {(["profile", "company", "password"] as Tab[]).map(t => (
            <button 
              key={t} 
              className={`py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                tab === t 
                  ? "border-indigo-600 text-indigo-600" 
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`} 
              onClick={() => setTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {msg && <div className="mx-6 mt-4 p-4 text-sm text-green-700 bg-green-100 rounded-lg border border-green-200">{msg}</div>}
        {err && <div className="mx-6 mt-4 p-4 text-sm text-red-700 bg-red-100 rounded-lg border border-red-200">{err}</div>}

        <div className="p-6 overflow-y-auto flex-1">
          {/* Profile Tab */}
          {tab === "profile" && (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className={labelClasses}>First Name</label>
                  <input className={inputClasses} value={profile.firstName} onChange={e => setProfile(p => ({ ...p, firstName: e.target.value }))} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelClasses}>Last Name</label>
                  <input className={inputClasses} value={profile.lastName} onChange={e => setProfile(p => ({ ...p, lastName: e.target.value }))} />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Email</label>
                <input type="email" className={inputClasses} value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} />
              </div>
              <button className={btnClasses} onClick={saveProfile} disabled={saving}>
                {saving ? <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full" /> : "Save Profile"}
              </button>
            </div>
          )}

          {/* Company Tab */}
          {tab === "company" && (
            <div className="flex flex-col gap-6">
              {/* Logo Upload */}
              <div className="flex items-center gap-5 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <div className="w-16 h-16 flex items-center justify-center bg-white border border-gray-200 rounded-lg overflow-hidden shrink-0">
                  {company.logo
                    ? <img src={company.logo} alt="logo" className="w-full h-full object-contain" />
                    : <span className="text-2xl font-bold text-gray-300 uppercase">{company.name?.[0] ?? "C"}</span>}
                </div>
                <div>
                  <button 
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors" 
                    onClick={() => fileRef.current?.click()}
                  >
                    Upload Logo
                  </button>
                  <p className="text-xs text-gray-500 mt-2">
                    PNG/JPG · Max 500KB
                  </p>
                </div>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Company Name</label>
                <input className={inputClasses} value={company.name} onChange={e => setCompany(c => ({ ...c, name: e.target.value }))} placeholder="Your Business Name" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className={labelClasses}>Invoice Prefix</label>
                  <input className={`${inputClasses} uppercase`} value={company.invoicePrefix} onChange={e => setCompany(c => ({ ...c, invoicePrefix: e.target.value.toUpperCase() }))} placeholder="INV" maxLength={6} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className={labelClasses}>Phone</label>
                  <input className={inputClasses} value={company.phone} onChange={e => setCompany(c => ({ ...c, phone: e.target.value }))} placeholder="+91 XXXXX XXXXX" />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Address</label>
                <input className={inputClasses} value={company.address} onChange={e => setCompany(c => ({ ...c, address: e.target.value }))} placeholder="Full business address" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>GSTIN</label>
                <input className={`${inputClasses} uppercase`} value={company.gstin} onChange={e => setCompany(c => ({ ...c, gstin: e.target.value.toUpperCase() }))} placeholder="22AAAAA0000A1Z5" maxLength={15} />
              </div>
              <button className={btnClasses} onClick={saveCompany} disabled={saving}>
                {saving ? <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full" /> : "Save Company"}
              </button>
            </div>
          )}

          {/* Password Tab */}
          {tab === "password" && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Current Password</label>
                <input type="password" className={inputClasses} value={pwd.currentPassword} onChange={e => setPwd(p => ({ ...p, currentPassword: e.target.value }))} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>New Password</label>
                <input type="password" className={inputClasses} value={pwd.newPassword} onChange={e => setPwd(p => ({ ...p, newPassword: e.target.value }))} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className={labelClasses}>Confirm New Password</label>
                <input type="password" className={inputClasses} value={pwd.confirm} onChange={e => setPwd(p => ({ ...p, confirm: e.target.value }))} />
              </div>
              <button className={btnClasses} onClick={savePassword} disabled={saving}>
                {saving ? <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full" /> : "Change Password"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};