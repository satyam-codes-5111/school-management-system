import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  Check,
  X,
  Clock,
  Users,
  Save,
  RefreshCw,
  AlertCircle,
  Search,
  GraduationCap,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function TakeAttendance() {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  const [attendance, setAttendance] = useState({});
  const [search, setSearch] = useState("");

  const [loadingClasses, setLoadingClasses] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ========================================
  // AUTH HEADER
  // ========================================

  const getAuthHeader = () => {
    const token = localStorage.getItem("token");

    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  // ========================================
  // FETCH TEACHER CLASSES
  // ========================================

  const fetchClasses = async () => {
    try {
      setLoadingClasses(true);
      setError("");

      const response = await fetch(`${API_URL}/teachers/my-classes`, {
        method: "GET",
        headers: getAuthHeader(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch classes.");
      }

      const classData = Array.isArray(data.classes)
        ? data.classes
        : Array.isArray(data.data)
          ? data.data
          : [];

      setClasses(classData);

      if (classData.length > 0) {
        setSelectedClass(classData[0]._id || classData[0].id);
      }
    } catch (err) {
      console.error("Classes Error:", err);
      setError(err.message || "Unable to load your classes.");
    } finally {
      setLoadingClasses(false);
    }
  };

  // ========================================
  // FETCH STUDENTS
  // ========================================

  const fetchStudents = async (classId) => {
    if (!classId) {
      setStudents([]);
      return;
    }

    try {
      setLoadingStudents(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/teachers/my-students?classId=${classId}`,
        {
          method: "GET",
          headers: getAuthHeader(),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch students.");
      }

      const studentData = Array.isArray(data.students)
        ? data.students
        : Array.isArray(data.data)
          ? data.data
          : [];

      setStudents(studentData);

      // Default every student to Present
      const defaultAttendance = {};

      studentData.forEach((student) => {
        const studentId = student._id || student.id;

        defaultAttendance[studentId] = "Present";
      });

      setAttendance(defaultAttendance);
    } catch (err) {
      console.error("Students Error:", err);
      setError(err.message || "Unable to load students.");
      setStudents([]);
    } finally {
      setLoadingStudents(false);
    }
  };

  // ========================================
  // INITIAL LOAD
  // ========================================

  useEffect(() => {
    fetchClasses();
  }, []);

  // ========================================
  // CLASS CHANGE
  // ========================================

  useEffect(() => {
    if (selectedClass) {
      fetchStudents(selectedClass);
    }
  }, [selectedClass]);

  // ========================================
  // CHANGE ATTENDANCE
  // ========================================

  const changeAttendance = (studentId, status) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  // ========================================
  // MARK ALL
  // ========================================

  const markAll = (status) => {
    const updatedAttendance = {};

    students.forEach((student) => {
      const studentId = student._id || student.id;

      updatedAttendance[studentId] = status;
    });

    setAttendance(updatedAttendance);
  };

  // ========================================
  // FILTER STUDENTS
  // ========================================

  const filteredStudents = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) {
      return students;
    }

    return students.filter((student) => {
      const name = student.name || "";
      const email = student.email || "";
      const rollNumber = student.rollNumber || student.roll || "";

      return (
        name.toLowerCase().includes(keyword) ||
        email.toLowerCase().includes(keyword) ||
        String(rollNumber).toLowerCase().includes(keyword)
      );
    });
  }, [students, search]);

  // ========================================
  // STATISTICS
  // ========================================

  const presentCount = students.filter(
    (student) => attendance[student._id || student.id] === "Present",
  ).length;

  const absentCount = students.filter(
    (student) => attendance[student._id || student.id] === "Absent",
  ).length;

  const lateCount = students.filter(
    (student) => attendance[student._id || student.id] === "Late",
  ).length;

  // ========================================
  // SAVE ATTENDANCE
  // ========================================

  const saveAttendance = async () => {
    if (!selectedClass) {
      setError("Please select a class first.");
      return;
    }

    if (students.length === 0) {
      setError("No students available for attendance.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const records = students.map((student) => {
        const studentId = student._id || student.id;

        return {
          student: studentId,
          studentName: student.name || "",
          classId: selectedClass,
          className:
            student.className || student.class || getSelectedClassName(),
          date: attendanceDate,
          status: attendance[studentId] || "Present",
        };
      });

      const response = await fetch(`${API_URL}/teachers/attendance`, {
        method: "POST",
        headers: getAuthHeader(),
        body: JSON.stringify({
          date: attendanceDate,
          classId: selectedClass,
          className: getSelectedClassName(),
          records,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save attendance.");
      }

      setSuccess("Attendance saved successfully.");

      setTimeout(() => {
        setSuccess("");
      }, 4000);
    } catch (err) {
      console.error("Save Attendance Error:", err);

      setError(err.message || "Unable to save attendance.");
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // REFRESH
  // ========================================

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      setError("");
      setSuccess("");

      if (selectedClass) {
        await fetchStudents(selectedClass);
      } else {
        await fetchClasses();
      }
    } finally {
      setRefreshing(false);
    }
  };

  // ========================================
  // SELECTED CLASS NAME
  // ========================================

  function getSelectedClassName() {
    const selected = classes.find(
      (item) => (item._id || item.id) === selectedClass,
    );

    if (!selected) {
      return "";
    }

    return selected.name || selected.className || selected.title || "Class";
  }

  // ========================================
  // LOADING
  // ========================================

  if (loadingClasses) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-slate-50 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">
          <div className="animate-pulse">
            <div className="h-8 w-64 rounded-lg bg-slate-200" />
            <div className="mt-2 h-4 w-80 rounded bg-slate-200" />

            <div className="mt-6 h-32 rounded-2xl bg-white" />

            <div className="mt-6 h-96 rounded-2xl bg-white" />
          </div>
        </div>
      </div>
    );
  }

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* ========================================
            HEADER
        ======================================== */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <CalendarCheck size={23} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
                Take Attendance
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Mark daily attendance for your students
              </p>
            </div>
          </div>

          <button
            onClick={handleRefresh}
            disabled={refreshing || loadingStudents}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* ========================================
            ALERTS
        ======================================== */}

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} className="mt-0.5 shrink-0" />

            <div>
              <p className="font-semibold">Attendance Error</p>

              <p className="mt-1 text-sm">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
            <Check size={20} className="shrink-0" />

            <p className="text-sm font-semibold">{success}</p>
          </div>
        )}

        {/* ========================================
            FILTER CARD
        ======================================== */}

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Class */}

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Select Class
              </label>

              <div className="relative">
                <GraduationCap
                  size={19}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="">Select a class</option>

                  {classes.map((item) => (
                    <option
                      key={item._id || item.id}
                      value={item._id || item.id}
                    >
                      {item.name || item.className || item.title || "Class"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date */}

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Attendance Date
              </label>

              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>
        </div>

        {/* ========================================
            STATS
        ======================================== */}

        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {/* Total */}

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <Users size={20} />
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">Total</p>

                <p className="text-xl font-bold text-slate-800">
                  {students.length}
                </p>
              </div>
            </div>
          </div>

          {/* Present */}

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <Check size={20} />
              </div>

              <div>
                <p className="text-xs font-medium text-emerald-700">Present</p>

                <p className="text-xl font-bold text-emerald-700">
                  {presentCount}
                </p>
              </div>
            </div>
          </div>

          {/* Absent */}

          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <X size={20} />
              </div>

              <div>
                <p className="text-xs font-medium text-red-700">Absent</p>

                <p className="text-xl font-bold text-red-700">{absentCount}</p>
              </div>
            </div>
          </div>

          {/* Late */}

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                <Clock size={20} />
              </div>

              <div>
                <p className="text-xs font-medium text-amber-700">Late</p>

                <p className="text-xl font-bold text-amber-700">{lateCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================
            STUDENT LIST
        ======================================== */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Toolbar */}

          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}

            <div className="relative w-full lg:max-w-md">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student by name or roll number..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* Mark All */}

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => markAll("Present")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                <Check size={15} />
                All Present
              </button>

              <button
                onClick={() => markAll("Absent")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <X size={15} />
                All Absent
              </button>

              <button
                onClick={() => markAll("Late")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-100"
              >
                <Clock size={15} />
                All Late
              </button>
            </div>
          </div>

          {/* Loading Students */}

          {loadingStudents ? (
            <div className="p-10 text-center">
              <RefreshCw
                size={28}
                className="mx-auto animate-spin text-indigo-600"
              />

              <p className="mt-3 text-sm text-slate-500">Loading students...</p>
            </div>
          ) : students.length === 0 ? (
            /* Empty */

            <div className="p-12 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Users size={28} />
              </div>

              <h3 className="mt-4 text-lg font-semibold text-slate-800">
                No students found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                There are no students assigned to this class.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-left">
                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        #
                      </th>

                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Student
                      </th>

                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Roll Number
                      </th>

                      <th className="px-5 py-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
                        Attendance
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((student, index) => {
                      const studentId = student._id || student.id;

                      const status = attendance[studentId] || "Present";

                      return (
                        <tr
                          key={studentId}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="px-5 py-4 text-sm font-medium text-slate-400">
                            {index + 1}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-600">
                                {(student.name || "S").charAt(0).toUpperCase()}
                              </div>

                              <div>
                                <p className="font-semibold text-slate-800">
                                  {student.name || "Unnamed Student"}
                                </p>

                                <p className="text-xs text-slate-500">
                                  {student.email || "No email"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4 text-sm font-medium text-slate-600">
                            {student.rollNumber || student.roll || "N/A"}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex justify-center gap-2">
                              {/* Present */}

                              <button
                                type="button"
                                onClick={() =>
                                  changeAttendance(studentId, "Present")
                                }
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                                  status === "Present"
                                    ? "bg-emerald-600 text-white shadow-sm"
                                    : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                }`}
                              >
                                <Check size={15} />
                                Present
                              </button>

                              {/* Absent */}

                              <button
                                type="button"
                                onClick={() =>
                                  changeAttendance(studentId, "Absent")
                                }
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                                  status === "Absent"
                                    ? "bg-red-600 text-white shadow-sm"
                                    : "bg-red-50 text-red-700 hover:bg-red-100"
                                }`}
                              >
                                <X size={15} />
                                Absent
                              </button>

                              {/* Late */}

                              <button
                                type="button"
                                onClick={() =>
                                  changeAttendance(studentId, "Late")
                                }
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                                  status === "Late"
                                    ? "bg-amber-500 text-white shadow-sm"
                                    : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                }`}
                              >
                                <Clock size={15} />
                                Late
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}

              <div className="divide-y divide-slate-100 md:hidden">
                {filteredStudents.map((student, index) => {
                  const studentId = student._id || student.id;

                  const status = attendance[studentId] || "Present";

                  return (
                    <div key={studentId} className="p-4">
                      <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-600">
                          {(student.name || "S").charAt(0).toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-800">
                            {index + 1}. {student.name || "Unnamed Student"}
                          </p>

                          <p className="text-xs text-slate-500">
                            Roll: {student.rollNumber || student.roll || "N/A"}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => changeAttendance(studentId, "Present")}
                          className={`flex items-center justify-center gap-1 rounded-lg px-2 py-2.5 text-xs font-bold ${
                            status === "Present"
                              ? "bg-emerald-600 text-white"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          <Check size={14} />
                          Present
                        </button>

                        <button
                          type="button"
                          onClick={() => changeAttendance(studentId, "Absent")}
                          className={`flex items-center justify-center gap-1 rounded-lg px-2 py-2.5 text-xs font-bold ${
                            status === "Absent"
                              ? "bg-red-600 text-white"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          <X size={14} />
                          Absent
                        </button>

                        <button
                          type="button"
                          onClick={() => changeAttendance(studentId, "Late")}
                          className={`flex items-center justify-center gap-1 rounded-lg px-2 py-2.5 text-xs font-bold ${
                            status === "Late"
                              ? "bg-amber-500 text-white"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          <Clock size={14} />
                          Late
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ========================================
              SAVE FOOTER
          ======================================== */}

          {students.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-700">
                  {getSelectedClassName()}
                </p>

                <p className="text-xs text-slate-500">Date: {attendanceDate}</p>
              </div>

              <button
                onClick={saveAttendance}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Attendance
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TakeAttendance;
