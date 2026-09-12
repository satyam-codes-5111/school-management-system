import React, { useEffect, useState } from "react";
import {
  CalendarCheck,
  Plus,
  Search,
  RefreshCw,
  Trash2,
  Eye,
  X,
  UserCheck,
  UserX,
  Clock,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [studentsLoading, setStudentsLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState(null);
  const [deleteAttendance, setDeleteAttendance] = useState(null);

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    student: "",
    studentName: "",
    className: "",
    date: new Date().toISOString().split("T")[0],
    status: "Present",
    remarks: "",
  });

  const token = localStorage.getItem("token");

  // ================================
  // FETCH ATTENDANCE
  // ================================

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/attendance`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch attendance");
      }

      let list = [];

      if (Array.isArray(data)) {
        list = data;
      } else if (Array.isArray(data.attendance)) {
        list = data.attendance;
      } else if (Array.isArray(data.data)) {
        list = data.data;
      }

      setAttendance(list);
    } catch (err) {
      setError(err.message || "Unable to load attendance");
    } finally {
      setLoading(false);
    }
  };

  // ================================
  // FETCH STUDENTS
  // ================================

  const fetchStudents = async () => {
    try {
      setStudentsLoading(true);

      const response = await fetch(`${API_URL}/students`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch students");
      }

      let list = [];

      if (Array.isArray(data)) {
        list = data;
      } else if (Array.isArray(data.students)) {
        list = data.students;
      } else if (Array.isArray(data.data)) {
        list = data.data;
      }

      setStudents(list);
    } catch (err) {
      setError(err.message || "Unable to load students");
    } finally {
      setStudentsLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
    fetchStudents();
  }, []);

  // ================================
  // FORM CHANGE
  // ================================
const handleChange = (e) => {
  const { name, value } = e.target;

  if (name === "student") {
    const selectedStudent = students.find(
      (student) => student._id === value
    );

    setFormData((prev) => ({
      ...prev,
      student: value,
      studentName: selectedStudent?.name || "",
      className:
        selectedStudent?.className ||
        selectedStudent?.class ||
        "",
    }));

    return;
  }

  setFormData((prev) => ({
    ...prev,
    [name]: value,
  }));
};

  // ================================
  // SUBMIT
  // ================================
const handleSubmit = async (e) => {
  e.preventDefault();

  setError("");

  if (!formData.student) {
    setError("Please select a student.");
    return;
  }

  if (!formData.date) {
    setError("Please select attendance date.");
    return;
  }

  try {
    setSaving(true);

    const response = await fetch(`${API_URL}/attendance`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        // IMPORTANT:
        // This is MongoDB Student ObjectId
        student: formData.student,

        className: formData.className,
        date: formData.date,
        status: formData.status,
        remarks: formData.remarks,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to save attendance"
      );
    }

    setFormData({
      student: "",
      studentName: "",
      className: "",
      date: new Date().toISOString().split("T")[0],
      status: "Present",
      remarks: "",
    });

    setShowForm(false);

    await fetchAttendance();
  } catch (err) {
    setError(err.message || "Unable to save attendance");
  } finally {
    setSaving(false);
  }
};

// ================================
  // DELETE
  // ================================

  const handleDelete = async () => {
    if (!deleteAttendance) return;

    try {
      const response = await fetch(
        `${API_URL}/attendance/${deleteAttendance._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete attendance");
      }

      setDeleteAttendance(null);

      fetchAttendance();
    } catch (err) {
      alert(err.message || "Unable to delete attendance");
    }
  };

  // ================================
  // FORMAT DATE
  // ================================

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ================================
  // FILTER
  // ================================

  const filteredAttendance = attendance.filter((item) => {
    const text = search.toLowerCase();

    return (
      item.studentName?.toLowerCase().includes(text) ||
      item.className?.toLowerCase().includes(text) ||
      item.status?.toLowerCase().includes(text) ||
      item.remarks?.toLowerCase().includes(text)
    );
  });

  // ================================
  // COUNTS
  // ================================

  const presentCount = attendance.filter(
    (item) => item.status === "Present",
  ).length;

  const absentCount = attendance.filter(
    (item) => item.status === "Absent",
  ).length;

  const lateCount = attendance.filter((item) => item.status === "Late").length;

  // ================================
  // STATUS UI
  // ================================

  const getStatusClass = (status) => {
    if (status === "Present") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Absent") {
      return "bg-red-100 text-red-700";
    }

    if (status === "Late") {
      return "bg-orange-100 text-orange-700";
    }

    return "bg-slate-100 text-slate-700";
  };

  return (
    <div className="space-y-6">
      {/* ================= HEADER ================= */}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Attendance Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage student attendance records
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchAttendance}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            onClick={() => {
              setError("");
              setShowForm(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={18} />
            Mark Attendance
          </button>
        </div>
      </div>

      {/* ================= ERROR ================= */}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ================= SUMMARY ================= */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Present */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Present</p>

              <h2 className="mt-2 text-2xl font-bold text-green-600">
                {presentCount}
              </h2>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-600">
              <UserCheck size={22} />
            </div>
          </div>
        </div>

        {/* Absent */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Absent</p>

              <h2 className="mt-2 text-2xl font-bold text-red-600">
                {absentCount}
              </h2>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-red-600">
              <UserX size={22} />
            </div>
          </div>
        </div>

        {/* Late */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Late</p>

              <h2 className="mt-2 text-2xl font-bold text-orange-600">
                {lateCount}
              </h2>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
              <Clock size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* ================= SEARCH ================= */}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative max-w-lg">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search student, class or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* ================= DESKTOP TABLE ================= */}

      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="bg-slate-50">
              <tr className="border-b border-slate-200">
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Student
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Class
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Date
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Status
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Remarks
                </th>

                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    Loading attendance...
                  </td>
                </tr>
              ) : filteredAttendance.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <CalendarCheck
                      size={42}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 font-medium text-slate-600">
                      No attendance records found
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Mark attendance to create a record.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredAttendance.map((item) => (
                  <tr key={item._id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">
                        {item.studentName || "-"}
                      </p>

                      <p className="text-xs text-slate-400">
                        ID: {item._id?.slice(-6)}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {item.className || "-"}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {formatDate(item.date)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusClass(
                          item.status,
                        )}`}
                      >
                        {item.status || "-"}
                      </span>
                    </td>

                    <td className="max-w-[220px] px-6 py-4 text-sm text-slate-600">
                      {item.remarks || "-"}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setSelectedAttendance(item)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                          title="View"
                        >
                          <Eye size={18} />
                        </button>

                        <button
                          onClick={() => setDeleteAttendance(item)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= MOBILE ================= */}

      <div className="space-y-4 md:hidden">
        {loading ? (
          <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
            Loading attendance...
          </div>
        ) : filteredAttendance.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center">
            <CalendarCheck size={42} className="mx-auto text-slate-300" />

            <p className="mt-3 font-medium text-slate-600">
              No attendance records found
            </p>
          </div>
        ) : (
          filteredAttendance.map((item) => (
            <div
              key={item._id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-slate-800">
                    {item.studentName || "-"}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {item.className || "Class not specified"}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                    item.status,
                  )}`}
                >
                  {item.status}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-400">Date</p>

                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {formatDate(item.date)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-400">Remarks</p>

                  <p className="mt-1 truncate text-sm font-medium text-slate-700">
                    {item.remarks || "-"}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => setSelectedAttendance(item)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-100 py-2.5 text-sm font-medium text-slate-700"
                >
                  <Eye size={16} />
                  View
                </button>

                <button
                  onClick={() => setDeleteAttendance(item)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-50 py-2.5 text-sm font-medium text-red-600"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ================= ADD ATTENDANCE MODAL ================= */}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Mark Attendance
                </h2>

                <p className="text-sm text-slate-500">
                  Create attendance record
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              {/* Student */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Student <span className="text-red-500">*</span>
                </label>

                <select
                  name="student"
                  value={formData.student}
                  onChange={handleChange}
                  disabled={studentsLoading}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">
                    {studentsLoading ? "Loading students..." : "Select Student"}
                  </option>

                  {students.map((student) => (
                    <option key={student._id} value={student._id}>
                      {student.name}
                      {student.rollNumber ? ` - ${student.rollNumber}` : ""}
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
                  placeholder="Class"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Date */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Date <span className="text-red-500">*</span>
                </label>

                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Status */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Attendance Status
                </label>

                <div className="grid grid-cols-3 gap-2">
                  {["Present", "Absent", "Late"].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          status,
                        }))
                      }
                      className={`rounded-xl border px-3 py-3 text-sm font-semibold ${
                        formData.status === status
                          ? getStatusClass(status) + " border-transparent"
                          : "border-slate-200 bg-white text-slate-600"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Remarks */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Remarks
                </label>

                <textarea
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Optional remarks..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Buttons */}

              <div className="flex gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  <CalendarCheck size={18} />

                  {saving ? "Saving..." : "Save Attendance"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= VIEW MODAL ================= */}

      {selectedAttendance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <h2 className="text-lg font-bold text-slate-800">
                Attendance Details
              </h2>

              <button
                onClick={() => setSelectedAttendance(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <p className="text-xs text-slate-400">Student</p>

                <p className="font-semibold text-slate-800">
                  {selectedAttendance.studentName || "-"}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Class</p>

                <p className="font-medium text-slate-700">
                  {selectedAttendance.className || "-"}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Date</p>

                <p className="font-medium text-slate-700">
                  {formatDate(selectedAttendance.date)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Status</p>

                <span
                  className={`inline-block rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusClass(
                    selectedAttendance.status,
                  )}`}
                >
                  {selectedAttendance.status || "-"}
                </span>
              </div>

              <div>
                <p className="text-xs text-slate-400">Remarks</p>

                <p className="font-medium text-slate-700">
                  {selectedAttendance.remarks || "-"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= DELETE MODAL ================= */}

      {deleteAttendance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Trash2 size={22} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-800">
              Delete Attendance?
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Are you sure you want to delete this attendance record?
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteAttendance(null)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Attendance;
