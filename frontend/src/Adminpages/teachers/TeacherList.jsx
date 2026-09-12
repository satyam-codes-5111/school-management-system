import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  User,
  Mail,
  Phone,
  BookOpen,
  RefreshCw,
  Loader2,
  AlertCircle,
  X,
  Eye,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function TeacherList() {
  const navigate = useNavigate();

  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [selectedTeacher, setSelectedTeacher] = useState(null);

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(`${API_URL}/teachers`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch teachers");
      }

      const teacherData =
        data.teachers || data.data || (Array.isArray(data) ? data : []);

      setTeachers(Array.isArray(teacherData) ? teacherData : []);
    } catch (err) {
      console.error("Teacher fetch error:", err);
      setError(err.message || "Failed to load teachers");
    } finally {
      setLoading(false);
    }
  };

  const filteredTeachers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return teachers;

    return teachers.filter((teacher) =>
      [
        teacher.name,
        teacher.email,
        teacher.phone,
        teacher.subject,
        teacher.qualification,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(keyword)),
    );
  }, [teachers, search]);

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      setDeleteLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(`${API_URL}/admin/delete-user/${deleteId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete teacher");
      }

      setTeachers((prev) => prev.filter((teacher) => teacher._id !== deleteId));

      setDeleteId(null);
    } catch (err) {
      console.error("Teacher delete error:", err);
      setError(err.message || "Failed to delete teacher");
    } finally {
      setDeleteLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "T";

    return name
      .trim()
      .split(" ")
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Teachers</h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage all teachers in your school
          </p>
        </div>

        <button
          onClick={() => navigate("/admin/teachers/add")}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-medium text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={19} />
          Add Teacher
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-center gap-3">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>

          <button
            onClick={() => setError("")}
            className="rounded-lg p-1 hover:bg-red-100"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Search / Actions */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, subject..."
              className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            onClick={fetchTeachers}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-500">Total Teachers</p>

        <p className="mt-1 text-2xl font-bold text-slate-900">
          {teachers.length}
        </p>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center gap-3 text-slate-600">
            <Loader2 size={24} className="animate-spin" />
            Loading teachers...
          </div>
        </div>
      ) : filteredTeachers.length === 0 ? (
        /* Empty */
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
            <User size={30} className="text-slate-400" />
          </div>

          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            No teachers found
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {search
              ? "Try a different search term."
              : "Start by adding a teacher."}
          </p>

          {!search && (
            <button
              onClick={() => navigate("/admin/teachers/add")}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
            >
              <Plus size={18} />
              Add Teacher
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Teacher
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Contact
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Subject
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Qualification
                    </th>

                    <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredTeachers.map((teacher) => (
                    <tr
                      key={teacher._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                            {getInitials(teacher.name)}
                          </div>

                          <div>
                            <p className="font-semibold text-slate-900">
                              {teacher.name || "N/A"}
                            </p>

                            <p className="text-xs text-slate-500">Teacher</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm text-slate-700">
                          {teacher.email || "N/A"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {teacher.phone || "No phone"}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700">
                          <BookOpen size={15} />
                          {teacher.subject || "Not assigned"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {teacher.qualification || "Not specified"}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setSelectedTeacher(teacher)}
                            title="View"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                          >
                            <Eye size={18} />
                          </button>

                          <button
                            onClick={() =>
                              navigate(`/admin/teachers/edit/${teacher._id}`)
                            }
                            title="Edit"
                            className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                          >
                            <Edit size={18} />
                          </button>

                          <button
                            onClick={() => setDeleteId(teacher._id)}
                            title="Delete"
                            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / Tablet Cards */}
          <div className="grid grid-cols-1 gap-4 lg:hidden">
            {filteredTeachers.map((teacher) => (
              <div
                key={teacher._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                      {getInitials(teacher.name)}
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {teacher.name || "N/A"}
                      </h3>

                      <p className="text-sm text-slate-500">
                        {teacher.email || "No email"}
                      </p>
                    </div>
                  </div>

                  <span className="rounded-lg bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                    Teacher
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                    <BookOpen size={18} className="text-blue-600" />

                    <div>
                      <p className="text-xs text-slate-500">Subject</p>

                      <p className="text-sm font-medium text-slate-800">
                        {teacher.subject || "Not assigned"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                    <Phone size={18} className="text-blue-600" />

                    <div>
                      <p className="text-xs text-slate-500">Phone</p>

                      <p className="text-sm font-medium text-slate-800">
                        {teacher.phone || "No phone"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
                  <button
                    onClick={() => setSelectedTeacher(teacher)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Eye size={17} />
                    View
                  </button>

                  <button
                    onClick={() =>
                      navigate(`/admin/teachers/edit/${teacher._id}`)
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-50 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-100"
                  >
                    <Edit size={17} />
                    Edit
                  </button>

                  <button
                    onClick={() => setDeleteId(teacher._id)}
                    className="flex items-center justify-center rounded-xl bg-red-50 px-4 py-2.5 text-red-600 hover:bg-red-100"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* View Modal */}
      {selectedTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <h2 className="text-lg font-bold text-slate-900">
                Teacher Details
              </h2>

              <button
                onClick={() => setSelectedTeacher(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-700">
                  {getInitials(selectedTeacher.name)}
                </div>

                <h3 className="mt-4 text-xl font-bold text-slate-900">
                  {selectedTeacher.name || "N/A"}
                </h3>

                <p className="text-sm text-slate-500">Teacher</p>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                  <Mail size={19} className="text-blue-600" />
                  <div>
                    <p className="text-xs text-slate-500">Email</p>
                    <p className="text-sm font-medium text-slate-800">
                      {selectedTeacher.email || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                  <Phone size={19} className="text-blue-600" />
                  <div>
                    <p className="text-xs text-slate-500">Phone</p>
                    <p className="text-sm font-medium text-slate-800">
                      {selectedTeacher.phone || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                  <BookOpen size={19} className="text-blue-600" />
                  <div>
                    <p className="text-xs text-slate-500">Subject</p>
                    <p className="text-sm font-medium text-slate-800">
                      {selectedTeacher.subject || "Not assigned"}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Qualification</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {selectedTeacher.qualification || "Not specified"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Joining Date</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {selectedTeacher.joiningDate || "Not specified"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Address</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {selectedTeacher.address || "Not specified"}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 p-4">
              <button
                onClick={() => setSelectedTeacher(null)}
                className="w-full rounded-xl bg-slate-900 py-3 font-medium text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="p-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
                <Trash2 size={25} className="text-red-600" />
              </div>

              <h2 className="mt-4 text-xl font-bold text-slate-900">
                Delete Teacher?
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                This teacher account will be permanently removed from the
                database. This action cannot be undone.
              </p>
            </div>

            <div className="flex gap-3 border-t border-slate-200 bg-slate-50 p-4">
              <button
                onClick={() => setDeleteId(null)}
                disabled={deleteLoading}
                className="flex-1 rounded-xl border border-slate-300 bg-white py-3 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleteLoading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 py-3 font-medium text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleteLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={18} />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TeacherList;
