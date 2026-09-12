import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  X,
  BookOpen,
  UserRound,
  RefreshCw,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function SubjectList() {
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedSubject, setSelectedSubject] = useState(null);
  const [deleteSubject, setDeleteSubject] = useState(null);

  const getToken = () => localStorage.getItem("token");

  const getSubjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/subjects`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch subjects");
      }

      let subjectData = [];

      if (Array.isArray(data)) {
        subjectData = data;
      } else if (Array.isArray(data.subjects)) {
        subjectData = data.subjects;
      } else if (Array.isArray(data.data)) {
        subjectData = data.data;
      }

      setSubjects(subjectData);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getSubjects();
  }, []);

  const handleDelete = async () => {
    if (!deleteSubject) return;

    try {
      const response = await fetch(`${API_URL}/subjects/${deleteSubject._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete subject");
      }

      setDeleteSubject(null);
      getSubjects();
    } catch (err) {
      alert(err.message || "Unable to delete subject");
    }
  };

  const getTeacherName = (teacher) => {
    if (!teacher) return "Not Assigned";

    if (typeof teacher === "object") {
      return teacher.name || teacher.email || "Not Assigned";
    }

    return "Assigned";
  };

  const filteredSubjects = subjects.filter((subject) => {
    const text = search.toLowerCase();

    return (
      subject.name?.toLowerCase().includes(text) ||
      subject.code?.toLowerCase().includes(text) ||
      subject.className?.toLowerCase().includes(text) ||
      getTeacherName(subject.teacher)?.toLowerCase().includes(text)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Subjects</h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage school subjects and assigned teachers
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={getSubjects}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <Link
            to="/admin/subjects/add"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Subject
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
            placeholder="Search subject, code, class or teacher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Desktop */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px]">
            <thead className="bg-slate-50">
              <tr className="border-b border-slate-200">
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Subject
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Code
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Class
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Teacher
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
                    Loading subjects...
                  </td>
                </tr>
              ) : filteredSubjects.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center">
                    <BookOpen size={42} className="mx-auto text-slate-300" />

                    <p className="mt-3 font-medium text-slate-600">
                      No subjects found
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Add a subject to get started.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredSubjects.map((subject) => (
                  <tr
                    key={subject._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                          <BookOpen size={20} />
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {subject.name}
                          </p>

                          <p className="text-xs text-slate-400">
                            ID: {subject._id?.slice(-6)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                        {subject.code}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {subject.className || "Not Assigned"}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <UserRound size={16} className="text-slate-400" />
                        {getTeacherName(subject.teacher)}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setSelectedSubject(subject)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                          title="View"
                        >
                          <Eye size={18} />
                        </button>

                        <button
                          onClick={() =>
                            navigate(`/admin/subjects/edit/${subject._id}`)
                          }
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>

                        <button
                          onClick={() => setDeleteSubject(subject)}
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

      {/* Mobile */}
      <div className="space-y-4 md:hidden">
        {loading ? (
          <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
            Loading subjects...
          </div>
        ) : filteredSubjects.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center">
            <BookOpen size={42} className="mx-auto text-slate-300" />

            <p className="mt-3 font-medium text-slate-600">No subjects found</p>
          </div>
        ) : (
          filteredSubjects.map((subject) => (
            <div
              key={subject._id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <BookOpen size={21} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-800">
                      {subject.name}
                    </h3>

                    <p className="text-sm text-slate-500">
                      Code: {subject.code}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedSubject(subject)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <Eye size={18} />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-400">Class</p>

                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {subject.className || "Not Assigned"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-400">Teacher</p>

                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {getTeacherName(subject.teacher)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() =>
                    navigate(`/admin/subjects/edit/${subject._id}`)
                  }
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-50 py-2.5 text-sm font-medium text-blue-600"
                >
                  <Edit size={16} />
                  Edit
                </button>

                <button
                  onClick={() => setDeleteSubject(subject)}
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
      {selectedSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <h2 className="text-lg font-bold text-slate-800">
                Subject Details
              </h2>

              <button
                onClick={() => setSelectedSubject(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <p className="text-xs text-slate-400">Subject Name</p>
                <p className="font-semibold text-slate-800">
                  {selectedSubject.name}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Subject Code</p>
                <p className="font-medium text-slate-700">
                  {selectedSubject.code}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Class</p>
                <p className="font-medium text-slate-700">
                  {selectedSubject.className || "Not Assigned"}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Teacher</p>
                <p className="font-medium text-slate-700">
                  {getTeacherName(selectedSubject.teacher)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Description</p>
                <p className="text-sm text-slate-600">
                  {selectedSubject.description || "No description available"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Trash2 size={22} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-800">
              Delete Subject?
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-700">
                {deleteSubject.name}
              </span>
              ?
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteSubject(null)}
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

export default SubjectList;
