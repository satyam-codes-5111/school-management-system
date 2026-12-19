import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck, KeyRound } from "lucide-react";

const API_URL = "https://school-management-system-1-2u12.onrender.com/api";

function VerifyOTP() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const savedEmail = sessionStorage.getItem("resetEmail");

    if (!savedEmail) {
      navigate("/forgot-password");
      return;
    }

    setEmail(savedEmail);
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!otp.trim()) {
      setError("Please enter the OTP.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("OTP must be exactly 6 digits.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/auth/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          otp,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid OTP.");
      }

      setMessage("OTP verified successfully.");

      sessionStorage.setItem("otpVerified", "true");

      setTimeout(() => {
        navigate("/reset-password");
      }, 800);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-indigo-600 px-6 py-8 text-white text-center">
            <div className="w-16 h-16 mx-auto bg-white/20 rounded-full flex items-center justify-center mb-4">
              <KeyRound size={32} />
            </div>

            <h1 className="text-2xl font-bold">Verify OTP</h1>

            <p className="text-indigo-100 mt-2 text-sm">
              Enter the 6-digit OTP sent to your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            {error && (
              <div className="mb-4 rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
                {error}
              </div>
            )}

            {message && (
              <div className="mb-4 rounded-lg bg-green-50 border border-green-200 text-green-700 px-4 py-3 text-sm">
                {message}
              </div>
            )}

            <div className="mb-4">
              <p className="text-sm text-slate-500">OTP sent for:</p>

              <p className="font-semibold text-slate-800 break-all">{email}</p>
            </div>

            <label className="block text-sm font-medium text-slate-700 mb-2">
              Enter OTP
            </label>

            <div className="relative">
              <ShieldCheck
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-center tracking-[0.5em] font-bold text-lg"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white py-3 rounded-xl font-semibold transition"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>

            <div className="flex justify-between mt-5 text-sm">
              <Link
                to="/forgot-password"
                className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
              >
                <ArrowLeft size={15} />
                Change Email
              </Link>

              <Link to="/login" className="text-slate-500 hover:text-slate-700">
                Login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default VerifyOTP;
