import React, { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Lock,
  Save,
  ShieldCheck,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { getAuthHeader } from "../utils/auth";

const API_URL = "http://localhost:5000/api";

function AdminProfile() {
  // =====================================================
  // STATE
  // =====================================================

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [admin, setAdmin] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    gender: "",
    dateOfBirth: "",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // =====================================================
  // LOAD PROFILE
  // =====================================================

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Authentication token not found. Please login again.");
      }

      const response = await fetch(`${API_URL}/admin/profile`, {
        method: "GET",
        headers: getAuthHeader(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load profile.");
      }

      // Backend can return either:
      // { success: true, user: {...} }
      // OR
      // { success: true, admin: {...} }

      const profile = data.user || data.admin || {};

      setAdmin({
        name: profile.name || "Administrator",
        email: profile.email || "",
        phone: profile.phone || "",
        address: profile.address || "",
        gender: profile.gender || "",
        dateOfBirth: profile.dateOfBirth
          ? String(profile.dateOfBirth).substring(0, 10)
          : "",
      });

      // Update localStorage safely
      try {
        const oldUser = JSON.parse(localStorage.getItem("user") || "{}");

        localStorage.setItem(
          "user",
          JSON.stringify({
            ...oldUser,
            ...profile,
            role: profile.role || "admin",
          }),
        );
      } catch (storageError) {
        console.error("LocalStorage update error:", storageError);
      }
    } catch (err) {
      console.error("Load Profile Error:", err);
      setError(err.message || "Failed to load profile.");
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setAdmin((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // UPDATE PROFILE
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      if (!admin.name.trim()) {
        setError("Full name is required.");
        setSaving(false);
        return;
      }

      const response = await fetch(`${API_URL}/admin/profile`, {
        method: "PUT",
        headers: getAuthHeader(),
        body: JSON.stringify({
          name: admin.name.trim(),
          phone: admin.phone,
          address: admin.address,
          gender: admin.gender,
          dateOfBirth: admin.dateOfBirth,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile.");
      }

      // IMPORTANT:
      // Backend returns "user", not necessarily "admin"
      const profile = data.user || data.admin || {};

      setAdmin({
        name: profile.name || admin.name || "Administrator",
        email: profile.email || admin.email || "",
        phone: profile.phone || "",
        address: profile.address || "",
        gender: profile.gender || "",
        dateOfBirth: profile.dateOfBirth
          ? String(profile.dateOfBirth).substring(0, 10)
          : "",
      });

      // Update localStorage safely
      try {
        const oldUser = JSON.parse(localStorage.getItem("user") || "{}");

        localStorage.setItem(
          "user",
          JSON.stringify({
            ...oldUser,
            ...profile,
            role: profile.role || "admin",
          }),
        );
      } catch (storageError) {
        console.error("LocalStorage update error:", storageError);
      }

      setMessage(data.message || "Profile updated successfully.");
    } catch (err) {
      console.error("Update Profile Error:", err);
      setError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // CHANGE PASSWORD
  // =====================================================

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    try {
      setMessage("");
      setError("");

      const { currentPassword, newPassword, confirmPassword } = passwords;

      if (!currentPassword || !newPassword || !confirmPassword) {
        setError("Please fill all password fields.");
        return;
      }

      if (newPassword.length < 6) {
        setError("New password must be at least 6 characters.");
        return;
      }

      if (newPassword !== confirmPassword) {
        setError("New passwords do not match.");
        return;
      }

      setPasswordSaving(true);

      const response = await fetch(`${API_URL}/admin/profile/password`, {
        method: "PUT",
        headers: getAuthHeader(),
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to change password.");
      }

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setMessage(data.message || "Password changed successfully.");
    } catch (err) {
      console.error("Change Password Error:", err);
      setError(err.message || "Failed to change password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  // =====================================================
  // LOADING SCREEN
  // =====================================================

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />

          <p className="mt-3 text-sm text-slate-500">Loading profile...</p>
        </div>
      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="min-h-full bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* =================================================
          HEADER
      ================================================= */}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
          Admin Profile
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage your administrator account and security settings.
        </p>
      </div>

      {/* =================================================
          SUCCESS MESSAGE
      ================================================= */}

      {message && (
        <div className="mb-5 flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
          <CheckCircle size={19} className="mt-0.5 shrink-0" />

          <span>{message}</span>
        </div>
      )}

      {/* =================================================
          ERROR MESSAGE
      ================================================= */}

      {error && (
        <div className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />

          <span>{error}</span>
        </div>
      )}

      {/* =================================================
          MAIN GRID
      ================================================= */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* =================================================
            PROFILE CARD
        ================================================= */}

        <div className="xl:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Profile Header */}

            <div className="border-b border-slate-200 bg-gradient-to-r from-indigo-600 to-indigo-500 px-6 py-7">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {/* Avatar */}

                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-white/30 bg-white text-2xl font-bold text-indigo-600 shadow-lg">
                  {admin.name ? admin.name.charAt(0).toUpperCase() : "A"}
                </div>

                {/* Profile Name */}

                <div className="text-white">
                  <h2 className="text-xl font-bold">
                    {admin.name || "Administrator"}
                  </h2>

                  <p className="mt-1 text-sm text-indigo-100">
                    {admin.email || "No email available"}
                  </p>

                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                    <ShieldCheck size={14} />
                    System Administrator
                  </div>
                </div>
              </div>
            </div>

            {/* =================================================
                PERSONAL INFORMATION FORM
            ================================================= */}

            <form onSubmit={handleSubmit} className="p-6">
              <div className="mb-5">
                <h3 className="text-base font-bold text-slate-800">
                  Personal Information
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Update your basic account information.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* NAME */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Full Name
                  </label>

                  <div className="relative">
                    <User
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="text"
                      name="name"
                      value={admin.name}
                      onChange={handleChange}
                      required
                      placeholder="Enter full name"
                      className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                {/* EMAIL */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="email"
                      value={admin.email}
                      disabled
                      className="h-11 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 pl-10 pr-3 text-sm text-slate-500 outline-none"
                    />
                  </div>

                  <p className="mt-1 text-xs text-slate-400">
                    Email cannot be changed here.
                  </p>
                </div>

                {/* PHONE */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Phone Number
                  </label>

                  <div className="relative">
                    <Phone
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="tel"
                      name="phone"
                      value={admin.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                      className="h-11 w-full rounded-lg border border-slate-200 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                {/* GENDER */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Gender
                  </label>

                  <select
                    name="gender"
                    value={admin.gender}
                    onChange={handleChange}
                    className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="">Select Gender</option>

                    <option value="Male">Male</option>

                    <option value="Female">Female</option>

                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* DATE OF BIRTH */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Date of Birth
                  </label>

                  <div className="relative">
                    <Calendar
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="date"
                      name="dateOfBirth"
                      value={admin.dateOfBirth}
                      onChange={handleChange}
                      className="h-11 w-full rounded-lg border border-slate-200 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                {/* ADDRESS */}

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Address
                  </label>

                  <div className="relative">
                    <MapPin
                      size={18}
                      className="absolute left-3 top-3 text-slate-400"
                    />

                    <textarea
                      name="address"
                      value={admin.address}
                      onChange={handleChange}
                      rows="3"
                      placeholder="Enter address"
                      className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>
              </div>

              {/* SAVE BUTTON */}

              <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={17} />

                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* =================================================
            PASSWORD / SECURITY CARD
        ================================================= */}

        <div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {/* Security Header */}

            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Lock size={21} />
              </div>

              <div>
                <h3 className="font-bold text-slate-800">Security</h3>

                <p className="text-xs text-slate-500">Change your password</p>
              </div>
            </div>

            {/* Password Form */}

            <form onSubmit={handlePasswordChange} className="space-y-5">
              {/* CURRENT PASSWORD */}

              <PasswordInput
                label="Current Password"
                value={passwords.currentPassword}
                show={showCurrent}
                setShow={setShowCurrent}
                onChange={(value) =>
                  setPasswords((prev) => ({
                    ...prev,
                    currentPassword: value,
                  }))
                }
              />

              {/* NEW PASSWORD */}

              <PasswordInput
                label="New Password"
                value={passwords.newPassword}
                show={showNew}
                setShow={setShowNew}
                onChange={(value) =>
                  setPasswords((prev) => ({
                    ...prev,
                    newPassword: value,
                  }))
                }
              />

              {/* CONFIRM PASSWORD */}

              <PasswordInput
                label="Confirm Password"
                value={passwords.confirmPassword}
                show={showConfirm}
                setShow={setShowConfirm}
                onChange={(value) =>
                  setPasswords((prev) => ({
                    ...prev,
                    confirmPassword: value,
                  }))
                }
              />

              {/* CHANGE PASSWORD BUTTON */}

              <button
                type="submit"
                disabled={passwordSaving}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Lock size={17} />

                {passwordSaving ? "Updating..." : "Change Password"}
              </button>
            </form>
          </div>

          {/* =================================================
              SECURITY NOTE
          ================================================= */}

          <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
            <div className="flex gap-3">
              <ShieldCheck
                size={20}
                className="mt-0.5 shrink-0 text-indigo-600"
              />

              <div>
                <p className="text-sm font-semibold text-indigo-800">
                  Account Security
                </p>

                <p className="mt-1 text-xs leading-5 text-indigo-700">
                  Use a strong password with at least 6 characters and never
                  share your administrator password.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// =====================================================
// PASSWORD INPUT COMPONENT
// =====================================================

function PasswordInput({ label, value, show, setShow, onChange }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <div className="relative">
        <Lock
          size={17}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
          className="h-11 w-full rounded-lg border border-slate-200 pl-10 pr-10 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />

        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
        >
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
}

export default AdminProfile;
