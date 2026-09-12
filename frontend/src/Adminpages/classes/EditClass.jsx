import React, { useEffect, useState } from "react";
import { ArrowLeft, Save, School } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function EditClass() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [teachers, setTeachers] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    teacher: "",
    students: 0,
    room: "",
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

        const [classResponse, teacherResponse] = await Promise.all([
          fetch(`${API_URL}/classes/${id}`, {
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

        const classData = await classResponse.json();
        const teacherData = await teacherResponse.json();

        if (!classResponse.ok) {
          throw new Error(classData.message || "Failed to load class");
        }

        let classInfo = classData.class || classData.data || classData;

        if (classInfo?.data) {
          classInfo = classInfo.data;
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
          name: classInfo.name || "",
          teacher:
            typeof classInfo.teacher === "object"
              ? classInfo.teacher?._id || ""
              : classInfo.teacher || "",
          students: classInfo.students || 0,
          room: classInfo.room || "",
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
      setError("Class name is required.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API_URL}/classes/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          teacher: formData.teacher || null,
          students: Number(formData.students) || 0,
          room: formData.room.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update class");
      }

      navigate("/admin/classes");
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-sm text-slate-500">Loading class...</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/admin/classes"
          className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm hover:bg-slate-50"
        >
          <ArrowLeft size={20} />
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-slate-800">Edit Class</h1>

          <p className="mt-1 text-sm text-slate-500">
            Update class information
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
              <School size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-800">
                Class Information
              </h2>

              <p className="text-sm text-slate-500">
                Update class details below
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

          {/* Class Name */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Class Name <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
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
                  {teacher.name} {teacher.subject ? `- ${teacher.subject}` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Students + Room */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Number of Students
              </label>

              <input
                type="number"
                name="students"
                min="0"
                value={formData.students}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Room
              </label>

              <input
                type="text"
                name="room"
                value={formData.room}
                onChange={handleChange}
                placeholder="Example: Room 101"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
            <Link
              to="/admin/classes"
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

              {saving ? "Updating..." : "Update Class"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default EditClass;
