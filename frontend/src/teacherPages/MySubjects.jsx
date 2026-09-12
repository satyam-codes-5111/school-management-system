import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Search,
  RefreshCw,
  Loader2,
  AlertCircle,
  UserCircle,
  GraduationCap,
  Hash,
  School,
  FileText,
} from "lucide-react";

import { getAuthHeader } from "../utils/auth";

function MySubjects() {
  const [subjects, setSubjects] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("All");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // ==========================================
  // FETCH MY SUBJECTS
  // ==========================================

  const fetchSubjects = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetch(
        "http://localhost:5000/api/teachers/my-subjects",
        {
          method: "GET",
          headers: getAuthHeader(),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load subjects");
      }

      setSubjects(result.subjects || result.data || []);
    } catch (error) {
      console.error("My Subjects Error:", error);

      setError(error.message || "Something went wrong while loading subjects.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    fetchSubjects();
  }, []);

  // ==========================================
  // CLASS LIST
  // ==========================================

  const classes = useMemo(() => {
    const classList = subjects
      .map((subject) => subject.className)
      .filter(Boolean);

    return ["All", ...new Set(classList)];
  }, [subjects]);

  // ==========================================
  // FILTER SUBJECTS
  // ==========================================

  const filteredSubjects = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return subjects.filter((subject) => {
      const matchesSearch =
        !searchValue ||
        subject.name?.toLowerCase().includes(searchValue) ||
        subject.code?.toLowerCase().includes(searchValue) ||
        subject.className?.toLowerCase().includes(searchValue) ||
        subject.description?.toLowerCase().includes(searchValue);

      const matchesClass =
        selectedClass === "All" || subject.className === selectedClass;

      return matchesSearch && matchesClass;
    });
  }, [subjects, search, selectedClass]);

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-indigo-600" />

          <p className="text-sm text-slate-500">Loading subjects...</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      {/* ======================================
          HEADER
      ====================================== */}

      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-3">
              <BookOpen className="h-6 w-6 text-indigo-600" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">My Subjects</h1>

              <p className="mt-1 text-sm text-slate-500">
                Subjects assigned to you by the administrator
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => fetchSubjects(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />

          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* ======================================
          ERROR MESSAGE
      ====================================== */}

      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

          <div>
            <p className="font-semibold">Failed to load subjects</p>

            <p className="mt-1 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* ======================================
          SUMMARY CARDS
      ====================================== */}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* TOTAL SUBJECTS */}

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Subjects
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {subjects.length}
              </h2>
            </div>

            <div className="rounded-xl bg-indigo-50 p-3">
              <BookOpen className="h-6 w-6 text-indigo-600" />
            </div>
          </div>
        </div>

        {/* TOTAL CLASSES */}

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Classes</p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {classes.length > 0 ? classes.length - 1 : 0}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-3">
              <School className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        {/* SHOWING */}

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Showing</p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {filteredSubjects.length}
              </h2>
            </div>

            <div className="rounded-xl bg-green-50 p-3">
              <GraduationCap className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* ======================================
          SEARCH + FILTER
      ====================================== */}

      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row">
          {/* SEARCH */}

          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by subject name, code, class..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {/* CLASS FILTER */}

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

      {/* ======================================
          NO SUBJECTS
      ====================================== */}

      {subjects.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
            <BookOpen className="h-8 w-8 text-slate-400" />
          </div>

          <h2 className="text-lg font-semibold text-slate-800">
            No Subjects Assigned
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            No subjects are currently assigned to you. Please contact the
            administrator if you think this is incorrect.
          </p>
        </div>
      ) : filteredSubjects.length === 0 ? (
        /* ======================================
           NO MATCHING SUBJECTS
        ====================================== */

        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <Search className="mx-auto mb-4 h-10 w-10 text-slate-400" />

          <h2 className="text-lg font-semibold text-slate-800">
            No Matching Subjects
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
            className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        /* ======================================
           SUBJECT CARDS
        ====================================== */

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredSubjects.map((subject) => (
            <div
              key={subject._id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              {/* CARD HEADER */}

              <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white p-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-indigo-100">
                    <BookOpen className="h-8 w-8 text-indigo-600" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-bold text-slate-900">
                      {subject.name || "Unnamed Subject"}
                    </h2>

                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-1">
                      <Hash className="h-3.5 w-3.5 text-indigo-600" />

                      <span className="text-xs font-semibold text-indigo-700">
                        {subject.code || "No Code"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD BODY */}

              <div className="space-y-4 p-5">
                {/* CLASS */}

                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-blue-50 p-2">
                    <School className="h-4 w-4 text-blue-600" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Class
                    </p>

                    <p className="truncate text-sm font-medium text-slate-700">
                      {subject.className || "Not assigned"}
                    </p>
                  </div>
                </div>

                {/* TEACHER */}

                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-purple-50 p-2">
                    <UserCircle className="h-4 w-4 text-purple-600" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Teacher
                    </p>

                    <p className="truncate text-sm font-medium text-slate-700">
                      {subject.teacher?.name || "You"}
                    </p>
                  </div>
                </div>

                {/* DESCRIPTION */}

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-green-50 p-2">
                    <FileText className="h-4 w-4 text-green-600" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Description
                    </p>

                    <p className="mt-1 text-sm leading-5 text-slate-600">
                      {subject.description || "No description available."}
                    </p>
                  </div>
                </div>

                {/* SUBJECT CODE */}

                <div className="border-t border-slate-100 pt-4">
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                    Subject Code: {subject.code || "N/A"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ======================================
          FOOTER COUNT
      ====================================== */}

      {filteredSubjects.length > 0 && (
        <div className="mt-6 text-center text-sm text-slate-500">
          Showing{" "}
          <span className="font-semibold text-slate-700">
            {filteredSubjects.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-slate-700">
            {subjects.length}
          </span>{" "}
          subjects
        </div>
      )}
    </div>
  );
}

export default MySubjects;
