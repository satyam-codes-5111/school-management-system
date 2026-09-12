import React, { useEffect, useState } from "react";
import {
  GraduationCap,
  BookOpen,
  Users,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Search,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function EnterMarks() {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const [examName, setExamName] = useState("Unit Test 1");

  const [maxMarks, setMaxMarks] = useState(100);

  const [marks, setMarks] = useState({});
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
  // FETCH CLASSES + SUBJECTS
  // ========================================

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      setError("");

      const [classResponse, subjectResponse] = await Promise.all([
        fetch(`${API_URL}/teachers/my-classes`, {
          headers: getAuthHeader(),
        }),

        fetch(`${API_URL}/teachers/my-subjects`, {
          headers: getAuthHeader(),
        }),
      ]);

      const classData = await classResponse.json();

      const subjectData = await subjectResponse.json();

      if (!classResponse.ok) {
        throw new Error(classData.message || "Failed to fetch classes.");
      }

      if (!subjectResponse.ok) {
        throw new Error(subjectData.message || "Failed to fetch subjects.");
      }

      const classList = Array.isArray(classData.classes)
        ? classData.classes
        : Array.isArray(classData.data)
          ? classData.data
          : [];

      const subjectList = Array.isArray(subjectData.subjects)
        ? subjectData.subjects
        : Array.isArray(subjectData.data)
          ? subjectData.data
          : [];

      setClasses(classList);
      setSubjects(subjectList);

      if (classList.length > 0) {
        setSelectedClass(classList[0]._id || classList[0].id);
      }

      if (subjectList.length > 0) {
        setSelectedSubject(subjectList[0]._id || subjectList[0].id);
      }
    } catch (err) {
      console.error("Enter Marks Initial Error:", err);

      setError(err.message || "Unable to load classes and subjects.");
    } finally {
      setLoading(false);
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

      const response = await fetch(
        `${API_URL}/teachers/my-students?classId=${classId}`,
        {
          headers: getAuthHeader(),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch students.");
      }

      const studentList = Array.isArray(data.students)
        ? data.students
        : Array.isArray(data.data)
          ? data.data
          : [];

      setStudents(studentList);

      const initialMarks = {};

      studentList.forEach((student) => {
        const id = student._id || student.id;

        initialMarks[id] = "";
      });

      setMarks(initialMarks);
    } catch (err) {
      console.error("Enter Marks Students Error:", err);

      setError(err.message || "Unable to load students.");

      setStudents([]);
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      fetchStudents(selectedClass);
    }
  }, [selectedClass]);

  // ========================================
  // CHANGE MARKS
  // ========================================

  const handleMarksChange = (studentId, value) => {
    if (value === "") {
      setMarks((prev) => ({
        ...prev,
        [studentId]: "",
      }));

      return;
    }

    const numericValue = Number(value);

    if (numericValue < 0 || numericValue > Number(maxMarks)) {
      return;
    }

    setMarks((prev) => ({
      ...prev,
      [studentId]: numericValue,
    }));
  };

  // ========================================
  // FILTER STUDENTS
  // ========================================

  const filteredStudents = students.filter((student) => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return true;

    return (
      (student.name || "").toLowerCase().includes(keyword) ||
      String(student.rollNumber || student.roll || "")
        .toLowerCase()
        .includes(keyword)
    );
  });

  // ========================================
  // SELECTED NAMES
  // ========================================

  const getClassName = () => {
    const item = classes.find((cls) => (cls._id || cls.id) === selectedClass);

    return item?.name || item?.className || item?.title || "Class";
  };

  const getSubjectName = () => {
    const item = subjects.find(
      (subject) => (subject._id || subject.id) === selectedSubject,
    );

    return item?.name || item?.subjectName || item?.title || "Subject";
  };

  // ========================================
  // SAVE MARKS
  // ========================================

  const saveMarks = async () => {
    if (!selectedClass) {
      setError("Please select a class.");
      return;
    }

    if (!selectedSubject) {
      setError("Please select a subject.");
      return;
    }

    if (!examName.trim()) {
      setError("Please enter exam name.");
      return;
    }

    if (students.length === 0) {
      setError("No students found.");
      return;
    }

    const incompleteStudent = students.find((student) => {
      const id = student._id || student.id;

      return marks[id] === "" || marks[id] === undefined || marks[id] === null;
    });

    if (incompleteStudent) {
      setError(`Please enter marks for ${incompleteStudent.name}.`);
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
          className: getClassName(),
          subjectId: selectedSubject,
          subjectName: getSubjectName(),
          examName: examName.trim(),
          marks: Number(marks[studentId]),
          maxMarks: Number(maxMarks),
        };
      });

      const response = await fetch(`${API_URL}/teachers/marks`, {
        method: "POST",
        headers: getAuthHeader(),
        body: JSON.stringify({
          classId: selectedClass,
          className: getClassName(),
          subjectId: selectedSubject,
          subjectName: getSubjectName(),
          examName: examName.trim(),
          maxMarks: Number(maxMarks),
          records,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save marks.");
      }

      setSuccess("Marks saved successfully.");

      setTimeout(() => {
        setSuccess("");
      }, 4000);
    } catch (err) {
      console.error("Save Marks Error:", err);

      setError(err.message || "Unable to save marks.");
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-slate-50 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="h-8 w-64 rounded bg-slate-200" />
          <div className="mt-2 h-4 w-80 rounded bg-slate-200" />

          <div className="mt-6 h-40 rounded-2xl bg-white" />

          <div className="mt-6 h-96 rounded-2xl bg-white" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}

        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <GraduationCap size={23} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
              Enter Marks
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Enter examination marks for your students
            </p>
          </div>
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

        {/* SUCCESS */}

        {success && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
            <CheckCircle2 size={20} />

            <p className="font-semibold">{success}</p>
          </div>
        )}

        {/* EXAM SETTINGS */}

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-800">
            Examination Details
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Class
              </label>

              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Select Class</option>

                {classes.map((item) => (
                  <option key={item._id || item.id} value={item._id || item.id}>
                    {item.name || item.className || item.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Subject
              </label>

              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Select Subject</option>

                {subjects.map((item) => (
                  <option key={item._id || item.id} value={item._id || item.id}>
                    {item.name || item.subjectName || item.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Exam Name
              </label>

              <input
                type="text"
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                placeholder="Unit Test 1"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Maximum Marks
              </label>

              <input
                type="number"
                min="1"
                value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>
        </div>

        {/* STUDENTS */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-bold text-slate-800">Student Marks</h2>

              <p className="mt-1 text-xs text-slate-500">
                {getClassName()} • {getSubjectName()}
              </p>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {loadingStudents ? (
            <div className="p-10 text-center">
              <RefreshCw
                size={28}
                className="mx-auto animate-spin text-indigo-600"
              />

              <p className="mt-3 text-sm text-slate-500">Loading students...</p>
            </div>
          ) : students.length === 0 ? (
            <div className="p-12 text-center">
              <Users size={40} className="mx-auto text-slate-300" />

              <p className="mt-4 font-semibold text-slate-800">
                No students found
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 text-left">
                      <th className="px-5 py-4 text-xs font-bold uppercase text-slate-500">
                        #
                      </th>

                      <th className="px-5 py-4 text-xs font-bold uppercase text-slate-500">
                        Student
                      </th>

                      <th className="px-5 py-4 text-xs font-bold uppercase text-slate-500">
                        Roll Number
                      </th>

                      <th className="px-5 py-4 text-center text-xs font-bold uppercase text-slate-500">
                        Marks
                      </th>

                      <th className="px-5 py-4 text-xs font-bold uppercase text-slate-500">
                        Max
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((student, index) => {
                      const id = student._id || student.id;

                      return (
                        <tr key={id} className="hover:bg-slate-50">
                          <td className="px-5 py-4 text-sm text-slate-400">
                            {index + 1}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-600">
                                {(student.name || "S").charAt(0).toUpperCase()}
                              </div>

                              <span className="font-semibold text-slate-800">
                                {student.name || "Unnamed Student"}
                              </span>
                            </div>
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-600">
                            {student.rollNumber || student.roll || "N/A"}
                          </td>

                          <td className="px-5 py-4">
                            <input
                              type="number"
                              min="0"
                              max={maxMarks}
                              value={marks[id] ?? ""}
                              onChange={(e) =>
                                handleMarksChange(id, e.target.value)
                              }
                              className="mx-auto block w-28 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center text-sm font-bold outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                              placeholder="0"
                            />
                          </td>

                          <td className="px-5 py-4 text-sm font-semibold text-slate-500">
                            {maxMarks}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-500">
                  Total Students:{" "}
                  <span className="font-bold text-slate-800">
                    {students.length}
                  </span>
                </p>

                <button
                  onClick={saveMarks}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <RefreshCw size={18} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      Save Marks
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default EnterMarks;
