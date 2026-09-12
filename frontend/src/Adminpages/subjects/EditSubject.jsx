import React, { useEffect, useState } from "react";
import { ArrowLeft, Save, BookOpen } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function EditSubject() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [teachers, setTeachers] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    teacher: "",
    className: "",
    description: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const getToken = () => localStorage.getItem("token");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const token = getToken();

        const [subjectResponse, teacherResponse] = await Promise.all([
          fetch(`${API_URL}/subjects/${id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),

          fetch(`${API_URL}/teachers`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        const subjectData = await subjectResponse.json();
        const teacherData = await teacherResponse.json();

        if (!subjectResponse.ok) {
          throw new Error(subjectData.message || "Failed to load subject");
        }

        let subjectInfo =
          subjectData.subject || subjectData.data || subjectData;

        if (subjectInfo?.data) {
          subjectInfo = subjectInfo.data;
        }

        let teacherList = [];

        if (Array.isArray(teacherData)) {
          teacherList = teacherData;
        } else if (Array.isArray(teacherData.teachers)) {
          teacherList = teacherData.teachers;
        } else if (Array.isArray(teacherData.data)) {
          teacherList = teacherData.data;
        }

        setTeachers(teacherList);

        setFormData({
          name: subjectInfo.name || "",
          code: subjectInfo.code || "",
          teacher:
            typeof subjectInfo.teacher === "object"
              ? subjectInfo.teacher?._id || ""
              : subjectInfo.teacher || "",
          className: subjectInfo.className || "",
          description: subjectInfo.description || "",
        });
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadData();
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!formData.name.trim()) {
      setError("Subject name is required.");
      return;
    }

    if (!formData.code.trim()) {
      setError("Subject code is required.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API_URL}/subjects/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          code: formData.code.trim().toUpperCase(),
          teacher: formData.teacher || null,
          className: formData.className.trim(),
          description: formData.description.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update subject");
      }

      navigate("/admin/subjects");
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm text-slate-500">Loading subject...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/admin/subjects"
          className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm hover:bg-slate-50"
        >
          <ArrowLeft size={20} />
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-slate-800">Edit Subject</h1>

          <p className="mt-1 text-sm text-slate-500">
            Update subject information
          </p>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="border-b border-slate-100 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <BookOpen size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-800">
                Subject Information
              </h2>

              <p className="text-sm text-slate-500">
                Update subject details below
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-5 p-6">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Name + Code */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Subject Name <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Subject Code <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm uppercase outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Teacher */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Assign Teacher
            </label>

            <select
              name="teacher"
              value={formData.teacher}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">No Teacher Assigned</option>

              {teachers.map((teacher) => (
                <option key={teacher._id} value={teacher._id}>
                  {teacher.name}
                  {teacher.subject ? ` - ${teacher.subject}` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Class */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Class
            </label>

            <input
              type="text"
              name="className"
              value={formData.className}
              onChange={handleChange}
              placeholder="Example: BCA 1st Year"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
            <Link
              to="/admin/subjects"
              className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={18} />

              {saving ? "Updating..." : "Update Subject"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default EditSubject;
