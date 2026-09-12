import React, { useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  UserCircle,
  Mail,
  Phone,
  BookOpen,
  GraduationCap,
  RefreshCw,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { getAuthHeader } from "../utils/auth";

function MyStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // =====================================================
  // FETCH MY STUDENTS
  // =====================================================

  const fetchStudents = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetch(
        "http://localhost:5000/api/teachers/my-students",
        {
          method: "GET",
          headers: getAuthHeader(),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load students");
      }

      setStudents(result.students || []);
    } catch (error) {
      console.error("My Students Error:", error);

      setError(error.message || "Something went wrong while loading students.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // =====================================================
  // GET UNIQUE CLASSES
  // =====================================================

  const classes = useMemo(() => {
    const classList = students
      .map((student) => student.className)
      .filter(Boolean);

    return ["All", ...new Set(classList)];
  }, [students]);

  // =====================================================
  // FILTER STUDENTS
  // =====================================================

  const filteredStudents = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return students.filter((student) => {
      const matchesSearch =
        !searchValue ||
        student.name?.toLowerCase().includes(searchValue) ||
        student.email?.toLowerCase().includes(searchValue) ||
        student.rollNumber?.toLowerCase().includes(searchValue) ||
        student.className?.toLowerCase().includes(searchValue);

      const matchesClass =
        selectedClass === "All" || student.className === selectedClass;

      return matchesSearch && matchesClass;
    });
  }, [students, search, selectedClass]);

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-indigo-600" />

          <p className="text-sm text-slate-500">Loading students...</p>
        </div>
      </div>
    );
  }

  // =====================================================
  // MAIN UI
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-3">
              <Users className="h-6 w-6 text-indigo-600" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">My Students</h1>

              <p className="mt-1 text-sm text-slate-500">
                Students from your assigned classes
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => fetchStudents(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />

          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* ================================================= */}
      {/* ERROR */}
      {/* ================================================= */}

      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

          <div>
            <p className="font-semibold">Failed to load students</p>

            <p className="mt-1 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* ================================================= */}
      {/* SUMMARY CARDS */}
      {/* ================================================= */}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Total Students */}

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Students
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {students.length}
              </h2>
            </div>

            <div className="rounded-xl bg-indigo-50 p-3">
              <Users className="h-6 w-6 text-indigo-600" />
            </div>
          </div>
        </div>

        {/* Total Classes */}

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">My Classes</p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {classes.length > 0 ? classes.length - 1 : 0}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-3">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        {/* Filtered Students */}

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Showing</p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {filteredStudents.length}
              </h2>
            </div>

            <div className="rounded-xl bg-green-50 p-3">
              <GraduationCap className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* ================================================= */}
      {/* SEARCH + FILTER */}
      {/* ================================================= */}

      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row">
          {/* Search */}

          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, roll number or class..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {/* Class Filter */}

          <div className="w-full md:w-56">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              {classes.map((className) => (
                <option key={className} value={className}>
                  {className === "All" ? "All Classes" : className}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ================================================= */}
      {/* NO STUDENTS */}
      {/* ================================================= */}

      {students.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
            <Users className="h-8 w-8 text-slate-400" />
          </div>

          <h2 className="text-lg font-semibold text-slate-800">
            No Students Found
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            No students are currently assigned to your classes. Please contact
            the administrator if you think this is incorrect.
          </p>
        </div>
      ) : filteredStudents.length === 0 ? (
        /* ================================================= */
        /* NO SEARCH RESULT */
        /* ================================================= */

        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <Search className="mx-auto mb-4 h-10 w-10 text-slate-400" />

          <h2 className="text-lg font-semibold text-slate-800">
            No Matching Students
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Try changing your search or class filter.
          </p>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSelectedClass("All");
            }}
            className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        /* ================================================= */
        /* STUDENTS GRID */
        /* ================================================= */

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredStudents.map((student) => (
            <div
              key={student._id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              {/* Card Header */}

              <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-100">
                    <UserCircle className="h-9 w-9 text-indigo-600" />
                  </div>

                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-bold text-slate-900">
                      {student.name || "Unnamed Student"}
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      {student.rollNumber
                        ? `Roll No: ${student.rollNumber}`
                        : "Roll number not available"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Card Body */}

              <div className="space-y-4 p-5">
                {/* Class */}

                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-blue-50 p-2">
                    <BookOpen className="h-4 w-4 text-blue-600" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Class
                    </p>

                    <p className="truncate text-sm font-medium text-slate-700">
                      {student.className || "Not assigned"}
                    </p>
                  </div>
                </div>

                {/* Email */}

                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-purple-50 p-2">
                    <Mail className="h-4 w-4 text-purple-600" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Email
                    </p>

                    <p className="truncate text-sm text-slate-700">
                      {student.email || "Not available"}
                    </p>
                  </div>
                </div>

                {/* Phone */}

                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-green-50 p-2">
                    <Phone className="h-4 w-4 text-green-600" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Phone
                    </p>

                    <p className="text-sm text-slate-700">
                      {student.phone || "Not available"}
                    </p>
                  </div>
                </div>

                {/* Role */}

                <div className="border-t border-slate-100 pt-4">
                  <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                    {student.role || "Student"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================================================= */}
      {/* FOOTER INFO */}
      {/* ================================================= */}

      {filteredStudents.length > 0 && (
        <div className="mt-6 text-center text-sm text-slate-500">
          Showing{" "}
          <span className="font-semibold text-slate-700">
            {filteredStudents.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-slate-700">
            {students.length}
          </span>{" "}
          students
        </div>
      )}
    </div>
  );
}

export default MyStudents;
