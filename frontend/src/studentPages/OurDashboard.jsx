import React, { useEffect, useState } from "react";
import {
  Users,
  BookOpen,
  CalendarCheck,
  IndianRupee,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login again.");
        return;
      }

      const response = await fetch(`${API_URL}/student/dashboard`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load dashboard");
      }

      setData(result);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
          <p className="text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-3">
          <AlertCircle className="text-red-600" size={24} />
          <div>
            <h3 className="font-semibold text-red-700">
              Unable to load dashboard
            </h3>
            <p className="mt-1 text-sm text-red-600">{error}</p>
          </div>
        </div>

        <button
          onClick={fetchDashboard}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  const student = data?.student || {};
  const summary = data?.summary || {};
  const attendance = data?.attendance || {};
  const fees = data?.fees || {};

  return (
    <div className="space-y-6">
      {/* =====================================================
          WELCOME
      ===================================================== */}

      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white shadow-lg">
        <p className="text-sm text-blue-100">Welcome back</p>

        <h1 className="mt-1 text-2xl font-bold">{student.name || "Student"}</h1>

        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          {student.rollNumber && (
            <span className="rounded-lg bg-white/15 px-3 py-1.5">
              Roll No: {student.rollNumber}
            </span>
          )}

          {student.className && (
            <span className="rounded-lg bg-white/15 px-3 py-1.5">
              Class: {student.className}
            </span>
          )}
        </div>
      </div>

      {/* =====================================================
          STAT CARDS
      ===================================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Subjects"
          value={summary.subjectCount || 0}
          icon={<BookOpen size={24} />}
          bg="bg-blue-50"
          iconBg="bg-blue-600"
        />

        <StatCard
          title="Attendance"
          value={`${attendance.percentage || 0}%`}
          icon={<CalendarCheck size={24} />}
          bg="bg-green-50"
          iconBg="bg-green-600"
        />

        <StatCard
          title="Present Days"
          value={attendance.present || 0}
          icon={<CheckCircle size={24} />}
          bg="bg-emerald-50"
          iconBg="bg-emerald-600"
        />

        <StatCard
          title="Fees Paid"
          value={`₹${fees.totalPaid || 0}`}
          icon={<IndianRupee size={24} />}
          bg="bg-purple-50"
          iconBg="bg-purple-600"
        />
      </div>

      {/* =====================================================
          ATTENDANCE + FEES
      ===================================================== */}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Attendance */}

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Attendance Summary
              </h2>

              <p className="text-sm text-gray-500">Your attendance overview</p>
            </div>

            <CalendarCheck className="text-blue-600" size={25} />
          </div>

          <div className="space-y-4">
            <ProgressRow
              label="Present"
              value={attendance.present || 0}
              total={attendance.total || 0}
            />

            <ProgressRow
              label="Late"
              value={attendance.late || 0}
              total={attendance.total || 0}
            />

            <ProgressRow
              label="Absent"
              value={attendance.absent || 0}
              total={attendance.total || 0}
            />
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <SmallStat label="Total" value={attendance.total || 0} />

            <SmallStat label="Present" value={attendance.present || 0} />

            <SmallStat label="Absent" value={attendance.absent || 0} />
          </div>
        </div>

        {/* Fees */}

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-800">Fee Summary</h2>

              <p className="text-sm text-gray-500">Your payment overview</p>
            </div>

            <IndianRupee className="text-purple-600" size={25} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FeeBox
              title="Total Paid"
              value={`₹${fees.totalPaid || 0}`}
              icon={<CheckCircle size={20} />}
            />

            <FeeBox
              title="Pending"
              value={`₹${fees.totalPending || 0}`}
              icon={<Clock size={20} />}
            />
          </div>

          <div className="mt-5 rounded-xl bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Total Fee Records</p>

            <p className="mt-1 text-2xl font-bold text-gray-800">
              {fees.totalRecords || 0}
            </p>
          </div>
        </div>
      </div>

      {/* =====================================================
          SUBJECTS
      ===================================================== */}

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-800">My Subjects</h2>

            <p className="text-sm text-gray-500">
              Subjects assigned to your class
            </p>
          </div>

          <BookOpen className="text-blue-600" size={25} />
        </div>

        {data?.subjects?.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.subjects.map((subject) => (
              <div
                key={subject._id}
                className="rounded-xl border border-gray-200 p-4 transition hover:border-blue-300 hover:shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      {subject.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Code: {subject.code}
                    </p>
                  </div>

                  <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                    <BookOpen size={18} />
                  </div>
                </div>

                {subject.teacher?.name && (
                  <p className="mt-3 text-sm text-gray-500">
                    Teacher:{" "}
                    <span className="font-medium text-gray-700">
                      {subject.teacher.name}
                    </span>
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-gray-50 p-8 text-center">
            <BookOpen size={40} className="mx-auto text-gray-300" />

            <p className="mt-3 text-gray-500">No subjects assigned yet.</p>
          </div>
        )}
      </div>

      {/* =====================================================
          RECENT ATTENDANCE
      ===================================================== */}

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-gray-800">Recent Attendance</h2>

          <p className="text-sm text-gray-500">
            Your latest attendance records
          </p>
        </div>

        {data?.recentAttendance?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Subject</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Remarks</th>
                </tr>
              </thead>

              <tbody>
                {data.recentAttendance.map((item) => (
                  <tr
                    key={item._id}
                    className="border-b border-gray-100 last:border-0"
                  >
                    <td className="px-3 py-3">
                      {new Date(item.date).toLocaleDateString("en-IN")}
                    </td>

                    <td className="px-3 py-3 font-medium">
                      {item.subjectName || "General"}
                    </td>

                    <td className="px-3 py-3">
                      <StatusBadge status={item.status} />
                    </td>

                    <td className="px-3 py-3 text-gray-500">
                      {item.remarks || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-6 text-center text-gray-500">
            No attendance records found.
          </p>
        )}
      </div>
    </div>
  );
}

// =====================================================
// STAT CARD
// =====================================================

function StatCard({ title, value, icon, bg, iconBg }) {
  return (
    <div className={`rounded-2xl ${bg} p-5 shadow-sm`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>

          <p className="mt-2 text-2xl font-bold text-gray-800">{value}</p>
        </div>

        <div className={`rounded-xl ${iconBg} p-3 text-white`}>{icon}</div>
      </div>
    </div>
  );
}

// =====================================================
// PROGRESS ROW
// =====================================================

function ProgressRow({ label, value, total }) {
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-gray-600">{label}</span>

        <span className="font-medium text-gray-700">{value}</span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-blue-600 transition-all"
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}

// =====================================================
// SMALL STAT
// =====================================================

function SmallStat({ label, value }) {
  return (
    <div className="rounded-xl bg-gray-50 p-3 text-center">
      <p className="text-xs text-gray-500">{label}</p>

      <p className="mt-1 text-lg font-bold text-gray-800">{value}</p>
    </div>
  );
}

// =====================================================
// FEE BOX
// =====================================================

function FeeBox({ title, value, icon }) {
  return (
    <div className="rounded-xl border border-gray-200 p-4">
      <div className="flex items-center gap-2 text-gray-500">
        {icon}

        <span className="text-sm">{title}</span>
      </div>

      <p className="mt-2 text-xl font-bold text-gray-800">{value}</p>
    </div>
  );
}

// =====================================================
// STATUS BADGE
// =====================================================

function StatusBadge({ status }) {
  if (status === "Present") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
        <CheckCircle size={13} />
        Present
      </span>
    );
  }

  if (status === "Late") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-700">
        <Clock size={13} />
        Late
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
      <XCircle size={13} />
      Absent
    </span>
  );
}

export default StudentDashboard;
