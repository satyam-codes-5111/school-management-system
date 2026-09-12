import React, { useEffect, useMemo, useState } from "react";
import {
  GraduationCap,
  BookOpen,
  Search,
  RefreshCw,
  AlertCircle,
  Users,
  TrendingUp,
  Award,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function MarksHistory() {
  const [records, setRecords] = useState([]);

  const [search, setSearch] = useState("");
  const [selectedExam, setSelectedExam] = useState("All");
  const [selectedSubject, setSelectedSubject] = useState("All");
  const [selectedClass, setSelectedClass] = useState("All");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  // ========================================
  // AUTH
  // ========================================

  const getAuthHeader = () => {
    const token = localStorage.getItem("token");

    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  // ========================================
  // FETCH MARKS
  // ========================================

  const fetchMarks = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetch(`${API_URL}/teachers/marks`, {
        method: "GET",
        headers: getAuthHeader(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch marks history.");
      }

      const marksData = Array.isArray(data.marks)
        ? data.marks
        : Array.isArray(data.records)
          ? data.records
          : Array.isArray(data.data)
            ? data.data
            : [];

      setRecords(marksData);
    } catch (err) {
      console.error("Marks History Error:", err);

      setError(err.message || "Unable to load marks history.");

      setRecords([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMarks();
  }, []);

  // ========================================
  // HELPERS
  // ========================================

  const getStudentName = (record) => {
    if (record.student && typeof record.student === "object") {
      return record.student.name || record.studentName || "Unknown Student";
    }

    return record.studentName || "Unknown Student";
  };

  const getRollNumber = (record) => {
    if (record.student && typeof record.student === "object") {
      return record.student.rollNumber || record.student.roll || "N/A";
    }

    return record.rollNumber || "N/A";
  };

  const getClassName = (record) => {
    return record.className || record.class || record.classTitle || "N/A";
  };

  const getSubjectName = (record) => {
    return record.subjectName || record.subject || record.subjectTitle || "N/A";
  };

  const getExamName = (record) => {
    return record.examName || record.exam || record.examType || "Exam";
  };

  const getMarks = (record) => {
    return Number(record.marks ?? record.obtainedMarks ?? record.score ?? 0);
  };

  const getMaxMarks = (record) => {
    return Number(record.maxMarks ?? record.totalMarks ?? 100);
  };

  const getPercentage = (record) => {
    const marks = getMarks(record);
    const maxMarks = getMaxMarks(record);

    if (!maxMarks) return 0;

    return Math.round((marks / maxMarks) * 100);
  };

  const getGrade = (percentage) => {
    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B+";
    if (percentage >= 60) return "B";
    if (percentage >= 50) return "C";
    if (percentage >= 40) return "D";
    return "F";
  };

  // ========================================
  // FILTER OPTIONS
  // ========================================

  const exams = useMemo(() => {
    return [...new Set(records.map((record) => getExamName(record)))];
  }, [records]);

  const subjects = useMemo(() => {
    return [...new Set(records.map((record) => getSubjectName(record)))];
  }, [records]);

  const classes = useMemo(() => {
    return [...new Set(records.map((record) => getClassName(record)))];
  }, [records]);

  // ========================================
  // FILTER RECORDS
  // ========================================

  const filteredRecords = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return records.filter((record) => {
      const studentName = getStudentName(record).toLowerCase();

      const roll = String(getRollNumber(record)).toLowerCase();

      const className = getClassName(record).toLowerCase();

      const subjectName = getSubjectName(record).toLowerCase();

      const matchesSearch =
        !keyword ||
        studentName.includes(keyword) ||
        roll.includes(keyword) ||
        className.includes(keyword) ||
        subjectName.includes(keyword);

      const matchesExam =
        selectedExam === "All" || getExamName(record) === selectedExam;

      const matchesSubject =
        selectedSubject === "All" || getSubjectName(record) === selectedSubject;

      const matchesClass =
        selectedClass === "All" || getClassName(record) === selectedClass;

      return matchesSearch && matchesExam && matchesSubject && matchesClass;
    });
  }, [records, search, selectedExam, selectedSubject, selectedClass]);

  // ========================================
  // STATISTICS
  // ========================================

  const averagePercentage =
    records.length > 0
      ? Math.round(
          records.reduce((total, record) => total + getPercentage(record), 0) /
            records.length,
        )
      : 0;

  const highestPercentage =
    records.length > 0
      ? Math.max(...records.map((record) => getPercentage(record)))
      : 0;

  const passedStudents = records.filter(
    (record) => getPercentage(record) >= 40,
  ).length;

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-slate-50 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="h-8 w-64 rounded bg-slate-200" />

          <div className="mt-2 h-4 w-80 rounded bg-slate-200" />

          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-28 rounded-2xl bg-white" />
            ))}
          </div>

          <div className="mt-6 h-96 rounded-2xl bg-white" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <Award size={23} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
                Marks History
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                View examination marks entered by you
              </p>
            </div>
          </div>

          <button
            onClick={() => fetchMarks(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} />

            <div>
              <p className="font-semibold">Marks Error</p>

              <p className="mt-1 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* STATS */}

        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <Users size={22} className="text-indigo-600" />

              <div>
                <p className="text-xs text-slate-500">Total Records</p>

                <p className="text-xl font-bold text-slate-800">
                  {records.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
            <div className="flex items-center gap-3">
              <TrendingUp size={22} className="text-blue-600" />

              <div>
                <p className="text-xs text-blue-700">Average</p>

                <p className="text-xl font-bold text-blue-700">
                  {averagePercentage}%
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-center gap-3">
              <Award size={22} className="text-emerald-600" />

              <div>
                <p className="text-xs text-emerald-700">Highest</p>

                <p className="text-xl font-bold text-emerald-700">
                  {highestPercentage}%
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-violet-200 bg-violet-50 p-5">
            <div className="flex items-center gap-3">
              <GraduationCap size={22} className="text-violet-600" />

              <div>
                <p className="text-xs text-violet-700">Passed</p>

                <p className="text-xl font-bold text-violet-700">
                  {passedStudents}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FILTERS */}

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <select
              value={selectedExam}
              onChange={(e) => setSelectedExam(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            >
              <option value="All">All Exams</option>

              {exams.map((exam) => (
                <option key={exam} value={exam}>
                  {exam}
                </option>
              ))}
            </select>

            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            >
              <option value="All">All Subjects</option>

              {subjects.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>

            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            >
              <option value="All">All Classes</option>

              {classes.map((className) => (
                <option key={className} value={className}>
                  {className}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* TABLE */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-bold text-slate-800">
                {filteredRecords.length}
              </span>{" "}
              records
            </p>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="p-12 text-center">
              <BookOpen size={40} className="mx-auto text-slate-300" />

              <h3 className="mt-4 font-semibold text-slate-800">
                No marks records found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try changing your filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 text-left">
                    <th className="px-5 py-4 text-xs font-bold uppercase text-slate-500">
                      Student
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase text-slate-500">
                      Class
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase text-slate-500">
                      Subject
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase text-slate-500">
                      Exam
                    </th>

                    <th className="px-5 py-4 text-center text-xs font-bold uppercase text-slate-500">
                      Marks
                    </th>

                    <th className="px-5 py-4 text-center text-xs font-bold uppercase text-slate-500">
                      Percentage
                    </th>

                    <th className="px-5 py-4 text-center text-xs font-bold uppercase text-slate-500">
                      Grade
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredRecords.map((record, index) => {
                    const percentage = getPercentage(record);

                    const grade = getGrade(percentage);

                    return (
                      <tr
                        key={record._id || record.id || index}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-600">
                              {getStudentName(record).charAt(0).toUpperCase()}
                            </div>

                            <div>
                              <p className="font-semibold text-slate-800">
                                {getStudentName(record)}
                              </p>

                              <p className="text-xs text-slate-500">
                                Roll: {getRollNumber(record)}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {getClassName(record)}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <BookOpen size={16} className="text-indigo-500" />

                            <span className="text-sm font-medium text-slate-700">
                              {getSubjectName(record)}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {getExamName(record)}
                        </td>

                        <td className="px-5 py-4 text-center">
                          <span className="font-bold text-slate-800">
                            {getMarks(record)}
                          </span>

                          <span className="text-slate-400">
                            {" "}
                            / {getMaxMarks(record)}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-center">
                          <span
                            className={`font-bold ${
                              percentage >= 40
                                ? "text-emerald-600"
                                : "text-red-600"
                            }`}
                          >
                            {percentage}%
                          </span>
                        </td>

                        <td className="px-5 py-4 text-center">
                          <span className="inline-flex min-w-10 items-center justify-center rounded-lg bg-indigo-100 px-2.5 py-1.5 text-xs font-bold text-indigo-700">
                            {grade}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MarksHistory;
