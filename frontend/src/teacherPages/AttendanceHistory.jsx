import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  Search,
  RefreshCw,
  AlertCircle,
  Check,
  X,
  Clock,
  Users,
  TrendingUp,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function AttendanceHistory() {
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const getAuthHeader = () => {
    const token = localStorage.getItem("token");

    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  // ========================================
  // FETCH ATTENDANCE HISTORY
  // ========================================

  const fetchAttendance = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetch(`${API_URL}/teachers/attendance`, {
        method: "GET",
        headers: getAuthHeader(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch attendance history.");
      }

      const attendanceData = Array.isArray(data.attendance)
        ? data.attendance
        : Array.isArray(data.records)
          ? data.records
          : Array.isArray(data.data)
            ? data.data
            : [];

      setRecords(attendanceData);
    } catch (err) {
      console.error("Attendance History Error:", err);

      setError(err.message || "Unable to load attendance history.");

      setRecords([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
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

  const getDate = (record) => {
    if (!record.date) return "N/A";

    return new Date(record.date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatus = (record) => {
    return record.status || "Present";
  };

  // ========================================
  // FILTER
  // ========================================

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const studentName = getStudentName(record).toLowerCase();

      const rollNumber = getRollNumber(record).toString().toLowerCase();

      const className = getClassName(record).toLowerCase();

      const keyword = search.toLowerCase().trim();

      const matchesSearch =
        !keyword ||
        studentName.includes(keyword) ||
        rollNumber.includes(keyword) ||
        className.includes(keyword);

      const matchesStatus =
        selectedStatus === "All" || getStatus(record) === selectedStatus;

      const recordDate = record.date
        ? new Date(record.date).toISOString().split("T")[0]
        : "";

      const matchesDate = !selectedDate || recordDate === selectedDate;

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [records, search, selectedStatus, selectedDate]);

  // ========================================
  // STATS
  // ========================================

  const presentCount = records.filter(
    (record) => getStatus(record) === "Present",
  ).length;

  const absentCount = records.filter(
    (record) => getStatus(record) === "Absent",
  ).length;

  const lateCount = records.filter(
    (record) => getStatus(record) === "Late",
  ).length;

  const attendancePercentage =
    records.length > 0
      ? Math.round(((presentCount + lateCount) / records.length) * 100)
      : 0;

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-slate-50 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="h-8 w-64 rounded-lg bg-slate-200" />

          <div className="mt-2 h-4 w-80 rounded bg-slate-200" />

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
              <CalendarCheck size={23} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
                Attendance History
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                View attendance records of your students
              </p>
            </div>
          </div>

          <button
            onClick={() => fetchAttendance(true)}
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
              <p className="font-semibold">Attendance Error</p>

              <p className="mt-1 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* STATS */}

        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <Users size={20} />
              </div>

              <div>
                <p className="text-xs text-slate-500">Total Records</p>

                <p className="text-xl font-bold text-slate-800">
                  {records.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-center gap-3">
              <Check className="text-emerald-600" size={22} />

              <div>
                <p className="text-xs text-emerald-700">Present</p>

                <p className="text-xl font-bold text-emerald-700">
                  {presentCount}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
            <div className="flex items-center gap-3">
              <X className="text-red-600" size={22} />

              <div>
                <p className="text-xs text-red-700">Absent</p>

                <p className="text-xl font-bold text-red-700">{absentCount}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-blue-600" size={22} />

              <div>
                <p className="text-xs text-blue-700">Attendance</p>

                <p className="text-xl font-bold text-blue-700">
                  {attendancePercentage}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FILTERS */}

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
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

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            >
              <option value="All">All Status</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Late">Late</option>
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
              attendance records
            </p>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="p-12 text-center">
              <CalendarCheck size={40} className="mx-auto text-slate-300" />

              <h3 className="mt-4 font-semibold text-slate-800">
                No attendance records found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try changing your search or filters.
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
                      Roll No.
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase text-slate-500">
                      Class
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase text-slate-500">
                      Date
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase text-slate-500">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredRecords.map((record, index) => {
                    const status = getStatus(record);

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

                            <span className="font-semibold text-slate-800">
                              {getStudentName(record)}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {getRollNumber(record)}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {getClassName(record)}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {getDate(record)}
                        </td>

                        <td className="px-5 py-4">
                          {status === "Present" && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700">
                              <Check size={14} />
                              Present
                            </span>
                          )}

                          {status === "Absent" && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700">
                              <X size={14} />
                              Absent
                            </span>
                          )}

                          {status === "Late" && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-700">
                              <Clock size={14} />
                              Late
                            </span>
                          )}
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

export default AttendanceHistory;
