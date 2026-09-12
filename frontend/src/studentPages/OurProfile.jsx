import React, { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  GraduationCap,
  Hash,
  UserRound,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function MyProfile() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Authentication token not found. Please login again.");
      }

      const response = await fetch(`${API_URL}/student/profile`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load profile");
      }

      setStudent(result.student || result.data || result);
    } catch (err) {
      console.error("Profile error:", err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <Loader2 size={42} className="mx-auto animate-spin text-blue-600" />

          <p className="mt-3 text-sm text-gray-500">Loading your profile...</p>
        </div>
      </div>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-start gap-3">
          <AlertCircle size={24} className="mt-0.5 text-red-600" />

          <div>
            <h2 className="font-semibold text-red-700">
              Unable to load profile
            </h2>

            <p className="mt-1 text-sm text-red-600">{error}</p>
          </div>
        </div>

        <button
          onClick={fetchProfile}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
        <User size={48} className="mx-auto text-gray-300" />

        <p className="mt-3 text-gray-500">Student profile not found.</p>
      </div>
    );
  }

  // =====================================================
  // PROFILE
  // =====================================================

  return (
    <div className="space-y-6">
      {/* =================================================
          HEADER
      ================================================= */}

      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white shadow-lg">
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          {/* Avatar */}

          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white/20 text-3xl font-bold ring-4 ring-white/20">
            {student.name ? student.name.charAt(0).toUpperCase() : "S"}
          </div>

          {/* Name */}

          <div className="text-center sm:text-left">
            <p className="text-sm text-blue-100">Student Profile</p>

            <h1 className="mt-1 text-2xl font-bold">
              {student.name || "Student"}
            </h1>

            <p className="mt-1 text-sm text-blue-100">
              {student.email || "No email available"}
            </p>

            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              {student.rollNumber && (
                <span className="rounded-lg bg-white/15 px-3 py-1 text-xs">
                  Roll No: {student.rollNumber}
                </span>
              )}

              {student.className && (
                <span className="rounded-lg bg-white/15 px-3 py-1 text-xs">
                  {student.className}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* =================================================
          PERSONAL INFORMATION
      ================================================= */}

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <UserRound size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Personal Information
            </h2>

            <p className="text-sm text-gray-500">Your personal details</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <InfoItem
            icon={<User size={19} />}
            label="Full Name"
            value={student.name}
          />

          <InfoItem
            icon={<Mail size={19} />}
            label="Email Address"
            value={student.email}
          />

          <InfoItem
            icon={<Phone size={19} />}
            label="Phone Number"
            value={student.phone}
          />

          <InfoItem
            icon={<UserRound size={19} />}
            label="Gender"
            value={student.gender}
          />

          <InfoItem
            icon={<Calendar size={19} />}
            label="Date of Birth"
            value={formatDate(student.dateOfBirth)}
          />

          <InfoItem
            icon={<MapPin size={19} />}
            label="Address"
            value={student.address}
          />
        </div>
      </section>

      {/* =================================================
          ACADEMIC INFORMATION
      ================================================= */}

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-green-50 p-3 text-green-600">
            <GraduationCap size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Academic Information
            </h2>

            <p className="text-sm text-gray-500">Your academic details</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <InfoItem
            icon={<GraduationCap size={19} />}
            label="Class"
            value={student.className}
          />

          <InfoItem
            icon={<Hash size={19} />}
            label="Roll Number"
            value={student.rollNumber}
          />

          <InfoItem
            icon={<Hash size={19} />}
            label="Student ID"
            value={student._id}
          />

          <InfoItem
            icon={<User size={19} />}
            label="Account Status"
            value={student.isActive ? "Active" : "Inactive"}
            valueClass={student.isActive ? "text-green-600" : "text-red-600"}
          />
        </div>
      </section>

      {/* =================================================
          ACCOUNT INFORMATION
      ================================================= */}

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-800">
            Account Information
          </h2>

          <p className="text-sm text-gray-500">System account details</p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <InfoItem
            icon={<User size={19} />}
            label="Role"
            value={student.role}
          />

          <InfoItem
            icon={<Calendar size={19} />}
            label="Account Created"
            value={formatDate(student.createdAt)}
          />

          <InfoItem
            icon={<Calendar size={19} />}
            label="Last Updated"
            value={formatDate(student.updatedAt)}
          />
        </div>
      </section>

      {/* =================================================
          NOTE
      ================================================= */}

      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
        <div className="flex gap-3">
          <AlertCircle size={20} className="mt-0.5 shrink-0 text-blue-600" />

          <div>
            <p className="text-sm font-medium text-blue-800">
              Profile information
            </p>

            <p className="mt-1 text-sm text-blue-700">
              If any of your information is incorrect, please contact the school
              administrator.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// =====================================================
// INFO ITEM
// =====================================================

function InfoItem({ icon, label, value, valueClass = "text-gray-800" }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
      <div className="flex items-center gap-2 text-gray-500">
        {icon}

        <span className="text-sm">{label}</span>
      </div>

      <p className={`mt-2 break-words font-semibold ${valueClass}`}>
        {value || "Not available"}
      </p>
    </div>
  );
}

// =====================================================
// DATE FORMATTER
// =====================================================

function formatDate(date) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default MyProfile;
