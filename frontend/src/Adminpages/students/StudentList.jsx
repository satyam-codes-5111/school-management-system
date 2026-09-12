import React, { useEffect, useState } from "react";
import {
  Users,
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  UserCircle,
  Mail,
  Phone,
  BookOpen,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function StudentList() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [deleteModal, setDeleteModal] = useState({
    open: false,
    student: null,
  });

  const [deleting, setDeleting] = useState(false);

  // =====================================================
  // GET TOKEN
  // =====================================================
  const getToken = () => {
    return localStorage.getItem("token");
  };

  // =====================================================
  // FETCH STUDENTS
  // =====================================================
  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await fetch(`${API_URL}/students`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch students");
      }

      // Backend response support
      let studentData = [];

      if (Array.isArray(data)) {
        studentData = data;
      } else if (Array.isArray(data.students)) {
        studentData = data.students;
      } else if (Array.isArray(data.data)) {
        studentData = data.data;
      }

      setStudents(studentData);
      setFilteredStudents(studentData);
    } catch (err) {
      console.error("Student fetch error:", err);
      setError(err.message || "Unable to load students");
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================
  useEffect(() => {
    fetchStudents();
  }, []);

  // =====================================================
  // SEARCH
  // =====================================================
  useEffect(() => {
    const searchValue = search.toLowerCase().trim();

    if (!searchValue) {
      setFilteredStudents(students);
      return;
    }

    const filtered = students.filter((student) => {
      return (
        student.name?.toLowerCase().includes(searchValue) ||
        student.email?.toLowerCase().includes(searchValue) ||
        student.className?.toLowerCase().includes(searchValue) ||
        student.rollNumber?.toLowerCase().includes(searchValue) ||
        student.phone?.toLowerCase().includes(searchValue)
      );
    });

    setFilteredStudents(filtered);
  }, [search, students]);

  // =====================================================
  // DELETE STUDENT
  // =====================================================
  const handleDelete = async () => {
    const student = deleteModal.student;

    if (!student?._id) {
      return;
    }

    try {
      setDeleting(true);
      setError("");

      const token = getToken();

      const response = await fetch(
        `${API_URL}/admin/delete-user/${student._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete student");
      }

      setStudents((prev) => prev.filter((item) => item._id !== student._id));

      setDeleteModal({
        open: false,
        student: null,
      });
    } catch (err) {
      console.error("Delete student error:", err);
      setError(err.message || "Unable to delete student");
    } finally {
      setDeleting(false);
    }
  };

  // =====================================================
  // AVATAR LETTER
  // =====================================================
  const getInitial = (name) => {
    if (!name) return "S";

    return name.charAt(0).toUpperCase();
  };

  // =====================================================
  // LOADING
  // =====================================================
  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />

          <p className="text-sm text-slate-500">Loading students...</p>
        </div>
      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================
  return (
    <div className="space-y-6">
      {/* =================================================
          HEADER
      ================================================= */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3">
              <Users className="h-6 w-6 text-blue-600" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-800">Students</h1>

              <p className="text-sm text-slate-500">Manage all students</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin/students/add")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus className="h-5 w-5" />
          Add Student
        </button>
      </div>

      {/* =================================================
          ERROR
      ================================================= */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <div className="flex-1">
            <p className="font-semibold">Error</p>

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
          STATS
      ================================================= */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Students</p>

              <p className="mt-1 text-3xl font-bold text-slate-800">
                {students.length}
              </p>
            </div>

            <div className="rounded-xl bg-blue-100 p-3">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Showing</p>

              <p className="mt-1 text-3xl font-bold text-slate-800">
                {filteredStudents.length}
              </p>
            </div>

            <div className="rounded-xl bg-green-100 p-3">
              <UserCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Role</p>

              <p className="mt-1 text-xl font-bold text-slate-800">Student</p>
            </div>

            <div className="rounded-xl bg-purple-100 p-3">
              <BookOpen className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* =================================================
          SEARCH + REFRESH
      ================================================= */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, class or roll number..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            type="button"
            onClick={fetchStudents}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* =================================================
          TABLE
      ================================================= */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Student
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Contact
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Class
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Roll Number
                </th>

                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="rounded-full bg-slate-100 p-4">
                        <Users className="h-8 w-8 text-slate-400" />
                      </div>

                      <h3 className="mt-4 text-base font-semibold text-slate-700">
                        No students found
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {search
                          ? "Try a different search."
                          : "No students have been added yet."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr
                    key={student._id}
                    className="transition hover:bg-slate-50"
                  >
                    {/* STUDENT */}
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                          {getInitial(student.name)}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {student.name || "—"}
                          </p>

                          <p className="text-xs text-slate-500">
                            {student.gender || "Student"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* CONTACT */}
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Mail className="h-4 w-4 text-slate-400" />
                          {student.email || "—"}
                        </div>

                        {student.phone && (
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Phone className="h-3.5 w-3.5 text-slate-400" />
                            {student.phone}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* CLASS */}
                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-purple-50 px-3 py-1.5 text-sm font-medium text-purple-700">
                        {student.className || "Not Assigned"}
                      </span>
                    </td>

                    {/* ROLL NUMBER */}
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-slate-700">
                        {student.rollNumber || "—"}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          title="Edit Student"
                          onClick={() =>
                            navigate(`/admin/students/edit/${student._id}`)
                          }
                          className="rounded-lg border border-blue-200 p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          title="Delete Student"
                          onClick={() =>
                            setDeleteModal({
                              open: true,
                              student,
                            })
                          }
                          className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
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

      {/* =================================================
          DELETE MODAL
      ================================================= */}
      {deleteModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-red-100 p-3">
                <Trash2 className="h-6 w-6 text-red-600" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Delete Student
                </h2>

                <p className="text-sm text-slate-500">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <p className="font-semibold text-slate-800">
                {deleteModal.student?.name}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {deleteModal.student?.email}
              </p>
            </div>

            <p className="mt-4 text-sm leading-6 text-slate-600">
              Are you sure you want to permanently delete this student account?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() =>
                  setDeleteModal({
                    open: false,
                    student: null,
                  })
                }
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting && <RefreshCw className="h-4 w-4 animate-spin" />}

                {deleting ? "Deleting..." : "Delete Student"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentList;
