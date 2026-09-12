import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  X,
  School,
  Users,
  UserRound,
  RefreshCw,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function ClassList() {
  const navigate = useNavigate();

  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedClass, setSelectedClass] = useState(null);
  const [deleteClass, setDeleteClass] = useState(null);

  const getToken = () => localStorage.getItem("token");

  const getClasses = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      const response = await fetch(`${API_URL}/classes`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch classes");
      }

      let classData = [];

      if (Array.isArray(data)) {
        classData = data;
      } else if (Array.isArray(data.classes)) {
        classData = data.classes;
      } else if (Array.isArray(data.data)) {
        classData = data.data;
      }

      setClasses(classData);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const getTeachers = async () => {
    try {
      const token = getToken();

      const response = await fetch(`${API_URL}/teachers`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) return;

      let teacherData = [];

      if (Array.isArray(data)) {
        teacherData = data;
      } else if (Array.isArray(data.teachers)) {
        teacherData = data.teachers;
      } else if (Array.isArray(data.data)) {
        teacherData = data.data;
      }

      setTeachers(teacherData);
    } catch (err) {
      console.error("Teacher fetch error:", err);
    }
  };

  useEffect(() => {
    getClasses();
    getTeachers();
  }, []);

  const handleDelete = async () => {
    if (!deleteClass) return;

    try {
      const token = getToken();

      const response = await fetch(`${API_URL}/classes/${deleteClass._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete class");
      }

      setDeleteClass(null);
      getClasses();
    } catch (err) {
      alert(err.message || "Unable to delete class");
    }
  };

  const getTeacherName = (teacher) => {
    if (!teacher) return "Not Assigned";

    if (typeof teacher === "object") {
      return teacher.name || teacher.email || "Not Assigned";
    }

    const found = teachers.find((item) => item._id === teacher);

    return found ? found.name : "Not Assigned";
  };

  const filteredClasses = classes.filter((item) => {
    const searchText = search.toLowerCase();

    return (
      item.name?.toLowerCase().includes(searchText) ||
      item.room?.toLowerCase().includes(searchText) ||
      getTeacherName(item.teacher)?.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Classes</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage school classes and assigned teachers
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={getClasses}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <Link
            to="/admin/classes/add"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Class
          </Link>
        </div>
      </div>

      {/* Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative max-w-md">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search class, room or teacher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="bg-slate-50">
              <tr className="border-b border-slate-200">
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Class
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Teacher
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Students
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Room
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
                    colSpan="5"
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    Loading classes...
                  </td>
                </tr>
              ) : filteredClasses.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center">
                    <School size={42} className="mx-auto text-slate-300" />

                    <p className="mt-3 font-medium text-slate-600">
                      No classes found
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Add a new class to get started.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredClasses.map((item) => (
                  <tr key={item._id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                          <School size={20} />
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {item.name}
                          </p>

                          <p className="text-xs text-slate-400">
                            ID: {item._id?.slice(-6)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <UserRound size={16} className="text-slate-400" />
                        {getTeacherName(item.teacher)}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Users size={16} className="text-slate-400" />
                        {item.students || 0}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {item.room || "Not Assigned"}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setSelectedClass(item)}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                          title="View"
                        >
                          <Eye size={18} />
                        </button>

                        <button
                          onClick={() =>
                            navigate(`/admin/classes/edit/${item._id}`)
                          }
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>

                        <button
                          onClick={() => setDeleteClass(item)}
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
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

      {/* Mobile Cards */}
      <div className="space-y-4 md:hidden">
        {loading ? (
          <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
            Loading classes...
          </div>
        ) : filteredClasses.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center">
            <School size={42} className="mx-auto text-slate-300" />
            <p className="mt-3 font-medium text-slate-600">No classes found</p>
          </div>
        ) : (
          filteredClasses.map((item) => (
            <div
              key={item._id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <School size={21} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-800">
                      {item.name}
                    </h3>

                    <p className="text-sm text-slate-500">
                      Room: {item.room || "Not Assigned"}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedClass(item)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <Eye size={18} />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-400">Teacher</p>

                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {getTeacherName(item.teacher)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-400">Students</p>

                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {item.students || 0}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => navigate(`/admin/classes/edit/${item._id}`)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-50 py-2.5 text-sm font-medium text-blue-600"
                >
                  <Edit size={16} />
                  Edit
                </button>

                <button
                  onClick={() => setDeleteClass(item)}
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

      {/* View Modal */}
      {selectedClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <h2 className="text-lg font-bold text-slate-800">
                Class Details
              </h2>

              <button
                onClick={() => setSelectedClass(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <p className="text-xs text-slate-400">Class Name</p>
                <p className="font-semibold text-slate-800">
                  {selectedClass.name}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Teacher</p>
                <p className="font-medium text-slate-700">
                  {getTeacherName(selectedClass.teacher)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Students</p>
                <p className="font-medium text-slate-700">
                  {selectedClass.students || 0}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Room</p>
                <p className="font-medium text-slate-700">
                  {selectedClass.room || "Not Assigned"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Trash2 size={22} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-800">
              Delete Class?
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-700">
                {deleteClass.name}
              </span>
              ?
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteClass(null)}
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

export default ClassList;
