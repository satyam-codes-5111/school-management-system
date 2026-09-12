import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  UserPlus,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  BookOpen,
  Hash,
  Lock,
  Save,
  RefreshCw,
  CheckCircle,
  Copy,
  X,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function AddStudent() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    password: "",
    phone: "",
    address: "",
    gender: "",
    dateOfBirth: "",
    className: "",
    rollNumber: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [createdAccount, setCreatedAccount] = useState(null);

  // =====================================================
  // INPUT CHANGE
  // =====================================================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // SUBMIT
  // =====================================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    // Basic validation
    if (!formData.name.trim()) {
      setError("Student name is required.");
      return;
    }

    if (!formData.password) {
      setError("Password is required.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await fetch(`${API_URL}/admin/create-user`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          role: "Student",
          password: formData.password,
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          gender: formData.gender,
          dateOfBirth: formData.dateOfBirth,
          className: formData.className.trim(),
          rollNumber: formData.rollNumber.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create student account.");
      }

      // =================================================
      // SUPPORT DIFFERENT BACKEND RESPONSE STRUCTURES
      // =================================================
      const account = data.user || data.data || data.student || data;

      setCreatedAccount({
        name: account.name || formData.name,
        email: account.email || data.email || "",
        password: account.password || data.password || formData.password,
      });

      // Reset form
      setFormData({
        name: "",
        password: "",
        phone: "",
        address: "",
        gender: "",
        dateOfBirth: "",
        className: "",
        rollNumber: "",
      });
    } catch (err) {
      console.error("Create student error:", err);

      setError(err.message || "Unable to create student account.");
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // COPY ACCOUNT DETAILS
  // =====================================================
  const copyAccountDetails = async () => {
    if (!createdAccount) return;

    const text = `Student Account
Name: ${createdAccount.name}
Email: ${createdAccount.email}
Password: ${createdAccount.password}`;

    try {
      await navigator.clipboard.writeText(text);
      alert("Account details copied.");
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  // =====================================================
  // INPUT COMPONENT
  // =====================================================
  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* =================================================
          HEADER
      ================================================= */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin/students")}
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">Add Student</h1>

            <p className="text-sm text-slate-500">
              Create a new student account
            </p>
          </div>
        </div>
      </div>

      {/* =================================================
          ERROR
      ================================================= */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <div className="flex-1">
            <p className="font-semibold">Unable to create student</p>

            <p className="mt-1 text-sm">{error}</p>
          </div>

          <button
            type="button"
            onClick={() => setError("")}
            className="rounded-lg p-1 hover:bg-red-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* =================================================
          FORM
      ================================================= */}
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        {/* =================================================
            ACCOUNT INFORMATION
        ================================================= */}
        <div className="border-b border-slate-200 p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3">
              <UserPlus className="h-5 w-5 text-blue-600" />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">Account Information</h2>

              <p className="text-sm text-slate-500">
                Login credentials for the student
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* NAME */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Student Name <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter student name"
                  className={`${inputClass} pl-11`}
                  required
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  className={`${inputClass} pl-11`}
                  minLength={6}
                  required
                />
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
            <strong>Note:</strong> Student email will be generated by the Admin
            system automatically.
          </div>
        </div>

        {/* =================================================
            PERSONAL INFORMATION
        ================================================= */}
        <div className="border-b border-slate-200 p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3">
              <User className="h-5 w-5 text-purple-600" />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">Personal Information</h2>

              <p className="text-sm text-slate-500">Basic student details</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* PHONE */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Phone Number
              </label>

              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            {/* GENDER */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Gender
              </label>

              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select gender</option>

                <option value="Male">Male</option>

                <option value="Female">Female</option>

                <option value="Other">Other</option>
              </select>
            </div>

            {/* DOB */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Date of Birth
              </label>

              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            {/* ADDRESS */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Address
              </label>

              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-5 w-5 text-slate-400" />

                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter address"
                  rows="1"
                  className={`${inputClass} resize-none pl-11`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* =================================================
            ACADEMIC INFORMATION
        ================================================= */}
        <div className="p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-green-100 p-3">
              <BookOpen className="h-5 w-5 text-green-600" />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">Academic Information</h2>

              <p className="text-sm text-slate-500">Class and roll number</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* CLASS */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Class
              </label>

              <div className="relative">
                <BookOpen className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                <input
                  type="text"
                  name="className"
                  value={formData.className}
                  onChange={handleChange}
                  placeholder="Example: BCA 1st Year"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            {/* ROLL NUMBER */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Roll Number
              </label>

              <div className="relative">
                <Hash className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                <input
                  type="text"
                  name="rollNumber"
                  value={formData.rollNumber}
                  onChange={handleChange}
                  placeholder="Example: BCA001"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* =================================================
            BUTTONS
        ================================================= */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 p-6 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => navigate("/admin/students")}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <RefreshCw className="h-5 w-5 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save className="h-5 w-5" />
                Create Student
              </>
            )}
          </button>
        </div>
      </form>

      {/* =================================================
          CREATED ACCOUNT MODAL
      ================================================= */}
      {createdAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            {/* HEADER */}
            <div className="flex items-center gap-3 border-b border-slate-200 p-6">
              <div className="rounded-full bg-green-100 p-3">
                <CheckCircle className="h-7 w-7 text-green-600" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Student Created
                </h2>

                <p className="text-sm text-slate-500">
                  Account created successfully
                </p>
              </div>
            </div>

            {/* ACCOUNT DETAILS */}
            <div className="p-6">
              <div className="rounded-xl bg-slate-50 p-5">
                <div className="mb-4">
                  <p className="text-xs font-medium uppercase text-slate-400">
                    Student Name
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {createdAccount.name}
                  </p>
                </div>

                <div className="mb-4">
                  <p className="text-xs font-medium uppercase text-slate-400">
                    Email
                  </p>

                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="break-all font-semibold text-slate-800">
                      {createdAccount.email || "Not returned by server"}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase text-slate-400">
                    Password
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {createdAccount.password}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
                Save these login details securely. The password may not be
                visible again after closing this message.
              </div>
            </div>

            {/* BUTTONS */}
            <div className="flex flex-col gap-3 border-t border-slate-200 p-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={copyAccountDetails}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Copy className="h-4 w-4" />
                Copy Details
              </button>

              <button
                type="button"
                onClick={() => {
                  setCreatedAccount(null);
                  navigate("/admin/students");
                }}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Go to Students
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AddStudent;
