import React, { useEffect, useState } from "react";
import {
  BookOpen,
  User,
  Hash,
  GraduationCap,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function MySubjects() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(`${API_URL}/student/subjects`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load subjects");
      }

      setSubjects(result.subjects || result.data || []);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 size={40} className="mx-auto animate-spin text-blue-600" />
          <p className="mt-3 text-sm text-gray-500">Loading subjects...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <div className="flex gap-3">
          <AlertCircle size={24} className="text-red-600" />

          <div>
            <h2 className="font-semibold text-red-700">
              Unable to load subjects
            </h2>

            <p className="mt-1 text-sm text-red-600">{error}</p>
          </div>
        </div>

        <button
          onClick={fetchSubjects}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}

      <div>
        <h1 className="text-2xl font-bold text-gray-800">My Subjects</h1>

        <p className="mt-1 text-sm text-gray-500">
          Subjects assigned to your class
        </p>
      </div>

      {/* Count */}

      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white shadow-lg">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-white/20 p-3">
            <BookOpen size={28} />
          </div>

          <div>
            <p className="text-sm text-blue-100">Total Subjects</p>

            <p className="text-3xl font-bold">{subjects.length}</p>
          </div>
        </div>
      </div>

      {/* Subjects */}

      {subjects.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
          <BookOpen size={50} className="mx-auto text-gray-300" />

          <h2 className="mt-4 font-semibold text-gray-700">
            No subjects found
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Subjects will appear here once they are assigned to your class.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {subjects.map((subject) => (
            <div
              key={subject._id}
              className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <BookOpen size={24} />
                </div>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                  {subject.code || "N/A"}
                </span>
              </div>

              <h2 className="mt-5 text-lg font-bold text-gray-800">
                {subject.name}
              </h2>

              {subject.description && (
                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {subject.description}
                </p>
              )}

              <div className="mt-5 space-y-3 border-t border-gray-100 pt-4">
                {subject.teacher?.name && (
                  <div className="flex items-center gap-3">
                    <User size={17} className="text-gray-400" />

                    <div>
                      <p className="text-xs text-gray-400">Teacher</p>

                      <p className="text-sm font-medium text-gray-700">
                        {subject.teacher.name}
                      </p>
                    </div>
                  </div>
                )}

                {subject.className && (
                  <div className="flex items-center gap-3">
                    <GraduationCap size={17} className="text-gray-400" />

                    <div>
                      <p className="text-xs text-gray-400">Class</p>

                      <p className="text-sm font-medium text-gray-700">
                        {subject.className}
                      </p>
                    </div>
                  </div>
                )}

                {subject.code && (
                  <div className="flex items-center gap-3">
                    <Hash size={17} className="text-gray-400" />

                    <div>
                      <p className="text-xs text-gray-400">Subject Code</p>

                      <p className="text-sm font-medium text-gray-700">
                        {subject.code}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MySubjects;
