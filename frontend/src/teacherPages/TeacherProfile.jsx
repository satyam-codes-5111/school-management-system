import React, { useEffect, useState } from "react";
import { Loader2, Save, UserCircle } from "lucide-react";

const API = "http://localhost:5000/api/teachers/profile/me";

function TeacherProfile() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    gender: "",
    dateOfBirth: "",
    subject: "",
    qualification: "",
    joiningDate: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await fetch(`${API}/teachers/profile/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const teacher = data.teacher || data.data;

        setFormData({
          name: teacher?.name || "",
          email: teacher?.email || "",
          phone: teacher?.phone || "",
          address: teacher?.address || "",
          gender: teacher?.gender || "",
          dateOfBirth: teacher?.dateOfBirth || "",
          subject: teacher?.subject || "",
          qualification: teacher?.qualification || "",
          joiningDate: teacher?.joiningDate || "",
        });
      } else {
        loadLocalUser();
      }
    } catch (error) {
      console.error("Profile Error:", error);
      loadLocalUser();
    } finally {
      setLoading(false);
    }
  };

  const loadLocalUser = () => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) return;

    try {
      const user = JSON.parse(storedUser);

      setFormData({
        name: user?.name || "",
        email: user?.email || "",
        phone: user?.phone || "",
        address: user?.address || "",
        gender: user?.gender || "",
        dateOfBirth: user?.dateOfBirth || "",
        subject: user?.subject || "",
        qualification: user?.qualification || "",
        joiningDate: user?.joiningDate || "",
      });
    } catch {
      console.error("Invalid user data");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await fetch(`${API}/teachers/profile/me`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          address: formData.address,
          gender: formData.gender,
          dateOfBirth: formData.dateOfBirth,
          subject: formData.subject,
          qualification: formData.qualification,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed");
      }

      if (data.success) {
        const updatedUser = data.teacher || data.data;

        if (updatedUser) {
          const oldUser = JSON.parse(
            localStorage.getItem("user") || "{}"
          );

          localStorage.setItem(
            "user",
            JSON.stringify({
              ...oldUser,
              ...updatedUser,
            })
          );
        }

        setMessage("Profile updated successfully.");
      } else {
        setMessage(data.message || "Profile update failed.");
      }
    } catch (error) {
      console.error("Update Profile Error:", error);
      setMessage(error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex items-center gap-2 text-slate-600">
          <Loader2 className="animate-spin" size={22} />
          Loading profile...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">
          My Profile
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View and manage your teacher profile.
        </p>
      </div>

      {/* Profile Card */}
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Profile Header */}
        <div className="border-b border-slate-200 p-6">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-slate-100 p-4">
              <UserCircle size={42} className="text-slate-600" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {formData.name || "Teacher"}
              </h2>

              <p className="text-sm text-slate-500">
                Teacher Profile
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          {message && (
            <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Input
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <Input
              label="Email"
              name="email"
              value={formData.email}
              disabled
            />

            <Input
              label="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />

            <Select
              label="Gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              options={["Male", "Female", "Other"]}
            />

            <Input
              label="Date of Birth"
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
            />

            <Input
              label="Subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
            />

            <Input
              label="Qualification"
              name="qualification"
              value={formData.qualification}
              onChange={handleChange}
            />

            <Input
              label="Joining Date"
              type="date"
              name="joiningDate"
              value={formData.joiningDate}
              disabled
            />

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Address
              </label>

              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows="4"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
                placeholder="Enter address"
              />
            </div>
          </div>

          {/* Button */}
          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-slate-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Input({
  label,
  name,
  value,
  onChange,
  type = "text",
  disabled = false,
  required = false,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        className={`w-full rounded-xl border px-4 py-3 outline-none transition ${
          disabled
            ? "cursor-not-allowed bg-slate-100 text-slate-500"
            : "border-slate-300 bg-white focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
        }`}
      />
    </div>
  );
}

function Select({ label, name, value, onChange, options }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
      >
        <option value="">Select Gender</option>

        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

export default TeacherProfile;