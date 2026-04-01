import { useState, useRef, KeyboardEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../../services/auth.service";

type Step = "email" | "otp" | "reset" | "success";

const EyeIcon = ({ visible }: { visible: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {visible ? (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </>
    ) : (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </>
    )}
  </svg>
);

export const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // ── Step 1: Send OTP ──────────────────────────────────────────────────────
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return setError("Please enter your email address.");
    setIsLoading(true);
    setError("");
    try {
      await authService.forgotPassword(email);
      setStep("otp");
      startResendCooldown();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to send OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // ── Step 2: Verify OTP ────────────────────────────────────────────────────
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpString = otp.join("");
    if (otpString.length < 6) return setError("Please enter the complete 6-digit OTP.");
    setIsLoading(true);
    setError("");
    try {
      await authService.verifyOtp(email, otpString);
      setStep("reset");
    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // ── Step 3: Reset Password ────────────────────────────────────────────────
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) return setError("Password must be at least 8 characters.");
    if (!/[A-Z]/.test(newPassword)) return setError("Password must contain an uppercase letter.");
    if (!/[a-z]/.test(newPassword)) return setError("Password must contain a lowercase letter.");
    if (!/[0-9]/.test(newPassword)) return setError("Password must contain a number.");
    if (newPassword !== confirmPassword) return setError("Passwords do not match.");
    setIsLoading(true);
    setError("");
    try {
      await authService.resetPassword(email, otp.join(""), newPassword);
      setStep("success");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to reset password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // ── Resend OTP ────────────────────────────────────────────────────────────
  const startResendCooldown = () => {
    setResendCooldown(60);
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) { clearInterval(interval); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setIsLoading(true);
    setError("");
    setOtp(["", "", "", "", "", ""]);
    try {
      await authService.forgotPassword(email);
      startResendCooldown();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to resend OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  // ── OTP input keyboard handling ───────────────────────────────────────────
  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1); // only last digit
    setOtp(newOtp);
    if (value && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) otpRefs.current[index - 1]?.focus();
    if (e.key === "ArrowRight" && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(""));
      otpRefs.current[5]?.focus();
    }
  };

  const maskedEmail = email
    ? email.replace(/^(.{2})(.*)(@.*)$/, (_, a, b, c) => a + "*".repeat(b.length) + c)
    : "";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg border border-gray-100">

        {/* ── Step: Email ───────────────────────────────────────────────── */}
        {step === "email" && (
          <>
            <div className="text-center">
              <div className="mx-auto text-4xl mb-4 flex justify-center">🔑</div>
              <h1 className="text-3xl font-extrabold text-gray-900">Forgot Password?</h1>
              <p className="mt-2 text-sm text-gray-600">Enter your email and we'll send you a reset OTP</p>
            </div>
            {error && <div className="p-4 text-sm text-red-700 bg-red-100 rounded-lg">{error}</div>}
            <form onSubmit={handleSendOtp} className="mt-8 space-y-6">
              <div className="flex flex-col gap-1">
                <label htmlFor="fp-email" className="block text-sm font-medium text-gray-700">Email Address</label>
                <input
                  id="fp-email"
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value.toLowerCase().trim())}
                  autoFocus
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                />
              </div>
              <button 
                type="submit" 
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors" 
                disabled={isLoading}
              >
                {isLoading ? <span className="animate-spin inline-block w-5 h-5 border-2 border-current border-t-transparent rounded-full" /> : "Send OTP"}
              </button>
            </form>
            <p className="mt-6 text-center text-sm text-gray-600">
              Remember your password? <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500">Sign in</Link>
            </p>
          </>
        )}

        {/* ── Step: OTP ─────────────────────────────────────────────────── */}
        {step === "otp" && (
          <>
            <div className="text-center">
              <div className="mx-auto text-4xl mb-4 flex justify-center">📬</div>
              <h1 className="text-3xl font-extrabold text-gray-900">Check Your Email</h1>
              <p className="mt-2 text-sm text-gray-600">
                We sent a 6-digit OTP to{" "}
                <strong className="text-gray-900 font-semibold">{maskedEmail}</strong>
              </p>
            </div>
            {error && <div className="p-4 text-sm text-red-700 bg-red-100 rounded-lg">{error}</div>}
            <form onSubmit={handleVerifyOtp} className="mt-8 space-y-6">
              <div className="flex flex-col gap-2">
                <label className="block text-sm font-medium text-gray-700 text-center">Enter OTP</label>
                <div className="flex gap-2 justify-center" onPaste={handleOtpPaste}>
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => { otpRefs.current[i] = el; }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      autoFocus={i === 0}
                      className={`w-12 h-12 text-center text-xl font-semibold border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors ${
                        digit ? "border-indigo-500 text-indigo-900 bg-indigo-50" : "border-gray-300 text-gray-900"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <button
                type="submit"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                disabled={isLoading || otp.join("").length < 6}
              >
                {isLoading ? <span className="animate-spin inline-block w-5 h-5 border-2 border-current border-t-transparent rounded-full" /> : "Verify OTP"}
              </button>
            </form>
            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-600">
              <span>Didn't receive it?</span>
              <button
                type="button"
                className="font-medium text-indigo-600 hover:text-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed bg-transparent border-none p-0"
                onClick={handleResend}
                disabled={resendCooldown > 0 || isLoading}
              >
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend OTP"}
              </button>
            </div>
          </>
        )}

        {/* ── Step: New Password ────────────────────────────────────────── */}
        {step === "reset" && (
          <>
            <div className="text-center">
              <div className="mx-auto text-4xl mb-4 flex justify-center">🔒</div>
              <h1 className="text-3xl font-extrabold text-gray-900">Set New Password</h1>
              <p className="mt-2 text-sm text-gray-600">Choose a strong password for your account</p>
            </div>
            {error && <div className="p-4 text-sm text-red-700 bg-red-100 rounded-lg">{error}</div>}
            <form onSubmit={handleResetPassword} className="mt-8 space-y-6">
              <div className="flex flex-col gap-1">
                <label htmlFor="new-password" className="block text-sm font-medium text-gray-700">New Password</label>
                <div className="relative mt-1">
                  <input
                    id="new-password"
                    type={showNewPassword ? "text" : "password"}
                    placeholder="Min 8 chars, uppercase, number"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    autoFocus
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors pr-10"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                    onClick={() => setShowNewPassword((v) => !v)}
                    tabIndex={-1}
                    aria-label={showNewPassword ? "Hide password" : "Show password"}
                  >
                    <EyeIcon visible={showNewPassword} />
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700">Confirm Password</label>
                <div className="relative mt-1">
                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Repeat your new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors pr-10"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    tabIndex={-1}
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    <EyeIcon visible={showConfirmPassword} />
                  </button>
                </div>
              </div>
              <div className="mt-4 space-y-2 text-sm">
                {[
                  { label: "At least 8 characters", ok: newPassword.length >= 8 },
                  { label: "One uppercase letter", ok: /[A-Z]/.test(newPassword) },
                  { label: "One lowercase letter", ok: /[a-z]/.test(newPassword) },
                  { label: "One number", ok: /[0-9]/.test(newPassword) },
                  { label: "Passwords match", ok: newPassword.length > 0 && newPassword === confirmPassword },
                ].map(({ label, ok }) => (
                  <div key={label} className={`flex items-center gap-2 ${ok ? "text-green-600" : "text-gray-500"}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${ok ? "bg-green-600" : "bg-gray-300"}`} />
                    {label}
                  </div>
                ))}
              </div>
              <button 
                type="submit" 
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors" 
                disabled={isLoading}
              >
                {isLoading ? <span className="animate-spin inline-block w-5 h-5 border-2 border-current border-t-transparent rounded-full" /> : "Reset Password"}
              </button>
            </form>
          </>
        )}

        {/* ── Step: Success ─────────────────────────────────────────────── */}
        {step === "success" && (
          <div className="text-center py-4">
            <div className="text-5xl mb-4 flex justify-center">✅</div>
            <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Password Reset!</h1>
            <p className="text-sm text-gray-600 mb-8">Your password has been updated successfully. You can now sign in with your new password.</p>
            <button
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              onClick={() => navigate("/login", { replace: true })}
            >
              Go to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
};