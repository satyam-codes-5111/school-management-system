import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  CheckCircle,
  XCircle,
  Clock,
  BookOpen,
  User,
  AlertCircle,
} from "lucide-react";

const API_URL = "http://localhost:5000";

function MyAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState("All");
  const [monthFilter, setMonthFilter] = useState("");

  // ============================================
  // FETCH ATTENDANCE
  // ============================================
  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");

        if (!token) {
          setError("Login session expired. Please login again.");
          return;
        }

        const response = await fetch(`${API_URL}/api/student/attendance`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to fetch attendance");
        }

        const records = Array.isArray(result.attendance)
          ? result.attendance
          : Array.isArray(result.data)
            ? result.data
            : Array.isArray(result.data?.attendance)
              ? result.data.attendance
              : [];

        setAttendance(records);
      } catch (err) {
        console.error("Attendance Error:", err);
        setError(err.message || "Unable to load attendance records.");
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, []);

  // ============================================
  // SUMMARY
  // ============================================
  const summary = useMemo(() => {
    const total = attendance.length;

    const present = attendance.filter(
      (item) => item.status === "Present",
    ).length;

    const absent = attendance.filter((item) => item.status === "Absent").length;

    const late = attendance.filter((item) => item.status === "Late").length;

    // Present + Late considered attended
    const attended = present + late;

    const percentage =
      total > 0 ? ((attended / total) * 100).toFixed(1) : "0.0";

    return {
      total,
      present,
      absent,
      late,
      percentage,
    };
  }, [attendance]);

  // ============================================
  // FILTER
  // ============================================
  const filteredAttendance = useMemo(() => {
    return attendance.filter((item) => {
      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      const matchesMonth =
        !monthFilter ||
        (item.date &&
          new Date(item.date).toISOString().slice(0, 7) === monthFilter);

      return matchesStatus && matchesMonth;
    });
  }, [attendance, statusFilter, monthFilter]);

  // ============================================
  // DATE FORMAT
  // ============================================
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ============================================
  // STATUS STYLE
  // ============================================
  const getStatusStyle = (status) => {
    switch (status) {
      case "Present":
        return "bg-green-100 text-green-700 border-green-200";

      case "Absent":
        return "bg-red-100 text-red-700 border-red-200";

      case "Late":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";

      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  // ============================================
  // STATUS ICON
  // ============================================
  const getStatusIcon = (status) => {
    if (status === "Present") {
      return <CheckCircle size={14} />;
    }

    if (status === "Absent") {
      return <XCircle size={14} />;
    }

    if (status === "Late") {
      return <Clock size={14} />;
    }

    return null;
  };

  // ============================================
  // LOADING
  // ============================================
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-6">
        <div className="max-w-7xl mx-auto animate-pulse space-y-6">
          <div className="h-10 bg-gray-200 rounded-lg w-64" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-32 bg-gray-200 rounded-2xl" />
            ))}
          </div>

          <div className="h-20 bg-gray-200 rounded-2xl" />

          <div className="h-96 bg-gray-200 rounded-2xl" />
        </div>
      </div>
    );
  }

  // ============================================
  // ERROR
  // ============================================
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex gap-4">
            <AlertCircle className="text-red-600 mt-1" size={24} />

            <div>
              <h2 className="text-lg font-semibold text-red-700">
                Unable to load attendance
              </h2>

              <p className="text-red-600 mt-1">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* ========================================
            HEADER
        ======================================== */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            My Attendance
          </h1>

          <p className="text-gray-500 mt-1">
            Track your attendance and daily attendance history
          </p>
        </div>

        {/* ========================================
            SUMMARY CARDS
        ======================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Overall */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Attendance %</p>

                <h2 className="text-3xl font-bold text-gray-800 mt-2">
                  {summary.percentage}%
                </h2>
              </div>

              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                <CalendarCheck size={25} className="text-blue-600" />
              </div>
            </div>

            <div className="mt-4 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{
                  width: `${Math.min(Number(summary.percentage), 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Present */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Present</p>

                <h2 className="text-3xl font-bold text-gray-800 mt-2">
                  {summary.present}
                </h2>
              </div>

              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                <CheckCircle size={25} className="text-green-600" />
              </div>
            </div>

            <p className="text-xs text-gray-400 mt-3">Days present</p>
          </div>

          {/* Late */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Late</p>

                <h2 className="text-3xl font-bold text-gray-800 mt-2">
                  {summary.late}
                </h2>
              </div>

              <div className="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center">
                <Clock size={25} className="text-yellow-600" />
              </div>
            </div>

            <p className="text-xs text-gray-400 mt-3">Late arrivals</p>
          </div>

          {/* Absent */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Absent</p>

                <h2 className="text-3xl font-bold text-gray-800 mt-2">
                  {summary.absent}
                </h2>
              </div>

              <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                <XCircle size={25} className="text-red-600" />
              </div>
            </div>

            <p className="text-xs text-gray-400 mt-3">Days absent</p>
          </div>
        </div>

        {/* ========================================
            FILTERS
        ======================================== */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex flex-col md:flex-row gap-4 md:items-end md:justify-between">
            {/* Status */}
            <div className="w-full md:w-64">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter by Status
              </label>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="All">All Status</option>
                <option value="Present">Present</option>
                <option value="Late">Late</option>
                <option value="Absent">Absent</option>
              </select>
            </div>

            {/* Month */}
            <div className="w-full md:w-64">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter by Month
              </label>

              <input
                type="month"
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Reset */}
            <button
              onClick={() => {
                setStatusFilter("All");
                setMonthFilter("");
              }}
              className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium transition"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* ========================================
            ATTENDANCE TABLE
        ======================================== */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <BookOpen size={20} className="text-blue-600" />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Attendance History
                </h2>

                <p className="text-sm text-gray-500">
                  Showing {filteredAttendance.length} record
                  {filteredAttendance.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
          </div>

          {filteredAttendance.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center">
                <CalendarCheck size={30} className="text-gray-400" />
              </div>

              <h3 className="mt-4 text-lg font-semibold text-gray-700">
                No attendance records found
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                Try changing your filters or check back later.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px]">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      #
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Date
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Subject
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Teacher
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Status
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Remarks
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredAttendance.map((item, index) => (
                    <tr
                      key={item._id || index}
                      className="hover:bg-gray-50 transition"
                    >
                      {/* Number */}
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {index + 1}
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <CalendarCheck size={16} className="text-gray-400" />

                          {formatDate(item.date)}
                        </div>
                      </td>

                      {/* Subject */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <BookOpen size={16} className="text-blue-500" />

                          <span className="text-sm font-medium text-gray-700">
                            {item.subject?.name ||
                              item.subjectName ||
                              "General"}
                          </span>
                        </div>
                      </td>

                      {/* Teacher */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <User size={16} className="text-gray-400" />

                          <span className="text-sm text-gray-600">
                            {item.teacher?.name || "—"}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold ${getStatusStyle(
                            item.status,
                          )}`}
                        >
                          {getStatusIcon(item.status)}
                          {item.status || "Unknown"}
                        </span>
                      </td>

                      {/* Remarks */}
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {item.remarks || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ========================================
            ATTENDANCE NOTE
        ======================================== */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
          <div className="flex gap-3">
            <AlertCircle size={20} className="text-blue-600 mt-0.5" />

            <div>
              <h3 className="font-semibold text-blue-800">
                Attendance Information
              </h3>

              <p className="text-sm text-blue-700 mt-1">
                Present and Late records are counted as attended days for the
                overall attendance percentage. If you find any incorrect
                attendance entry, contact your teacher or school administration.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyAttendance;
