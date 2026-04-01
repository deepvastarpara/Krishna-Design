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
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md bg-white shadow-lg rounded-xl p-8">

        {/* ── Step: Email ───────────────────────────────────────────────── */}
        {step === "email" && (
          <>
            <div className="text-center mb-6">
              <div className="text-3xl mb-2">🔑</div>
              <h1 className="text-2xl font-semibold text-gray-800">Forgot Password?</h1>
              <p className="text-sm text-gray-500 mt-1">
                Enter your email and we'll send you a reset OTP
              </p>
            </div>

            {error && (
              <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                {error}
              </div>
            )}

            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label
                  htmlFor="fp-email"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Email Address
                </label>

                <input
                  id="fp-email"
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value.toLowerCase().trim())
                  }
                  autoFocus
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-60 flex justify-center"
              >
                {isLoading ? <span className="animate-spin">⏳</span> : "Send OTP"}
              </button>
            </form>

            <p className="text-sm text-gray-600 text-center mt-4">
              Remember your password?{" "}
              <Link to="/login" className="text-blue-600 hover:underline">
                Sign in
              </Link>
            </p>
          </>
        )}

        {/* ── Step: OTP ─────────────────────────────────────────────────── */}
        {step === "otp" && (
          <>
            <div className="text-center mb-6">
              <div className="text-3xl mb-2">📬</div>
              <h1 className="text-2xl font-semibold text-gray-800">
                Check Your Email
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                We sent a 6-digit OTP to{" "}
                <strong className="text-gray-800">{maskedEmail}</strong>
              </p>
            </div>

            {error && (
              <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                {error}
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter OTP
                </label>

                <div
                  className="grid grid-cols-6 gap-2"
                  onPaste={handleOtpPaste}
                >
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        otpRefs.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) =>
                        handleOtpChange(i, e.target.value)
                      }
                      onKeyDown={(e) =>
                        handleOtpKeyDown(i, e)
                      }
                      className={`h-11 text-center border rounded-lg text-lg outline-none focus:ring-2 focus:ring-blue-500 ${
                        digit ? "border-blue-500" : "border-gray-300"
                      }`}
                      autoFocus={i === 0}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.join("").length < 6}
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-60 flex justify-center"
              >
                {isLoading ? <span className="animate-spin">⏳</span> : "Verify OTP"}
              </button>
            </form>

            <div className="flex justify-center items-center gap-2 mt-4 text-sm text-gray-600">
              <span>Didn't receive it?</span>

              <button
                className="text-blue-600 hover:underline disabled:text-gray-400"
                onClick={handleResend}
                disabled={resendCooldown > 0 || isLoading}
              >
                {resendCooldown > 0
                  ? `Resend in ${resendCooldown}s`
                  : "Resend OTP"}
              </button>
            </div>
          </>
        )}

        {/* ── Step: New Password ────────────────────────────────────────── */}
        {step === "reset" && (
          <>
            <div className="text-center mb-6">
              <div className="text-3xl mb-2">🔒</div>
              <h1 className="text-2xl font-semibold text-gray-800">
                Set New Password
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Choose a strong password for your account
              </p>
            </div>

            {error && (
              <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                {error}
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label
                  htmlFor="new-password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  New Password
                </label>

                <div className="relative">
                  <input
                    id="new-password"
                    type={showNewPassword ? "text" : "password"}
                    placeholder="Min 8 chars, uppercase, number"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    autoFocus
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                  />

                  <button
                    type="button"
                    className="absolute right-2 top-2 text-gray-500"
                    onClick={() =>
                      setShowNewPassword((v) => !v)
                    }
                    tabIndex={-1}
                  >
                    <EyeIcon visible={showNewPassword} />
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Confirm Password
                </label>

                <div className="relative">
                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Repeat your new password"
                    value={confirmPassword}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                  />

                  <button
                    type="button"
                    className="absolute right-2 top-2 text-gray-500"
                    onClick={() =>
                      setShowConfirmPassword((v) => !v)
                    }
                    tabIndex={-1}
                  >
                    <EyeIcon visible={showConfirmPassword} />
                  </button>
                </div>
              </div>

              <div className="text-sm space-y-1">
                {[
                  { label: "At least 8 characters", ok: newPassword.length >= 8 },
                  { label: "One uppercase letter", ok: /[A-Z]/.test(newPassword) },
                  { label: "One lowercase letter", ok: /[a-z]/.test(newPassword) },
                  { label: "One number", ok: /[0-9]/.test(newPassword) },
                  { label: "Passwords match", ok: newPassword.length > 0 && newPassword === confirmPassword },
                ].map(({ label, ok }) => (
                  <div
                    key={label}
                    className={`flex items-center gap-2 ${
                      ok ? "text-green-600" : "text-gray-500"
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-current"></span>
                    {label}
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-60 flex justify-center"
              >
                {isLoading ? <span className="animate-spin">⏳</span> : "Reset Password"}
              </button>
            </form>
          </>
        )}

        {/* ── Step: Success ─────────────────────────────────────────────── */}
        {step === "success" && (
          <div className="text-center">
            <div className="text-4xl mb-3">✅</div>
            <h1 className="text-2xl font-semibold text-gray-800">
              Password Reset!
            </h1>
            <p className="text-sm text-gray-500 mt-2">
              Your password has been updated successfully. You can now sign in
              with your new password.
            </p>

            <button
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition mt-4"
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