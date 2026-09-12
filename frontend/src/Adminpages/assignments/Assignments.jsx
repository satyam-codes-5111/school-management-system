import React, { useEffect, useMemo, useState } from "react";

import {
  UserCheck,
  Users,
  GraduationCap,
  School,
  BookOpen,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Search,
  ArrowRight,
  UserRound,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function Assignments() {
  /* =====================================================
     STATE
  ===================================================== */

  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const [teacherClassForm, setTeacherClassForm] = useState({
    teacherId: "",
    classId: "",
  });

  const [studentClassForm, setStudentClassForm] = useState({
    studentId: "",
    classId: "",
  });

  const [subjectForm, setSubjectForm] = useState({
    teacherId: "",
    subjectId: "",
    classId: "",
  });

  const [teacherSearch, setTeacherSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [subjectSearch, setSubjectSearch] = useState("");

  /* =====================================================
     AUTH
  ===================================================== */

  const getHeaders = () => {
    const token = localStorage.getItem("token");

    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  /* =====================================================
     MESSAGE
  ===================================================== */

  const showMessage = (type, text) => {
    setMessage({
      type,
      text,
    });

    setTimeout(() => {
      setMessage({
        type: "",
        text: "",
      });
    }, 3500);
  };

  /* =====================================================
     API HELPER
  ===================================================== */

  const apiRequest = async (endpoint, options = {}) => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Login session expired. Please login again.");
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        ...getHeaders(),
        ...(options.headers || {}),
      },
    });

    let data = {};

    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      window.location.href = "/login";

      throw new Error("Session expired. Please login again.");
    }

    if (response.status === 403) {
      throw new Error(
        data.message || "You are not authorized to perform this action.",
      );
    }

    if (!response.ok) {
      throw new Error(
        data.message || "Something went wrong. Please try again.",
      );
    }

    return data;
  };

  /* =====================================================
     LOAD ASSIGNMENT DATA
  ===================================================== */

  const loadAssignmentData = async () => {
    try {
      setLoading(true);

      const data = await apiRequest("/admin/assignments/data");

      setTeachers(data.teachers || []);
      setStudents(data.students || []);
      setClasses(data.classes || []);
      setSubjects(data.subjects || []);
    } catch (error) {
      console.error("Assignment Data Error:", error);

      showMessage("error", error.message || "Failed to load assignment data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssignmentData();
  }, []);

  /* =====================================================
     TEACHER → CLASS
  ===================================================== */

  const handleTeacherClassSubmit = async (e) => {
    e.preventDefault();

    if (!teacherClassForm.teacherId || !teacherClassForm.classId) {
      showMessage("error", "Please select Teacher and Class.");
      return;
    }

    try {
      setSubmitting(true);

      await apiRequest("/admin/assignments/teacher-class", {
        method: "PUT",
        body: JSON.stringify(teacherClassForm),
      });

      showMessage("success", "Teacher assigned to class successfully.");

      setTeacherClassForm({
        teacherId: "",
        classId: "",
      });

      await loadAssignmentData();
    } catch (error) {
      console.error(error);

      showMessage("error", error.message || "Failed to assign teacher.");
    } finally {
      setSubmitting(false);
    }
  };

  /* =====================================================
     STUDENT → CLASS
  ===================================================== */

  const handleStudentClassSubmit = async (e) => {
    e.preventDefault();

    if (!studentClassForm.studentId || !studentClassForm.classId) {
      showMessage("error", "Please select Student and Class.");
      return;
    }

    try {
      setSubmitting(true);

      await apiRequest("/admin/assignments/student-class", {
        method: "PUT",
        body: JSON.stringify(studentClassForm),
      });

      showMessage("success", "Student assigned to class successfully.");

      setStudentClassForm({
        studentId: "",
        classId: "",
      });

      await loadAssignmentData();
    } catch (error) {
      console.error(error);

      showMessage("error", error.message || "Failed to assign student.");
    } finally {
      setSubmitting(false);
    }
  };

  /* =====================================================
     TEACHER → SUBJECT → CLASS
  ===================================================== */

  const handleSubjectSubmit = async (e) => {
    e.preventDefault();

    if (
      !subjectForm.teacherId ||
      !subjectForm.subjectId ||
      !subjectForm.classId
    ) {
      showMessage("error", "Please select Teacher, Subject and Class.");
      return;
    }

    try {
      setSubmitting(true);

      await apiRequest("/admin/assignments/subject", {
        method: "PUT",
        body: JSON.stringify(subjectForm),
      });

      showMessage("success", "Subject assigned successfully.");

      setSubjectForm({
        teacherId: "",
        subjectId: "",
        classId: "",
      });

      await loadAssignmentData();
    } catch (error) {
      console.error(error);

      showMessage("error", error.message || "Failed to assign subject.");
    } finally {
      setSubmitting(false);
    }
  };

  /* =====================================================
     REMOVE TEACHER
  ===================================================== */

  const removeTeacher = async (classId) => {
    const confirmed = window.confirm("Remove teacher from this class?");

    if (!confirmed) return;

    try {
      setSubmitting(true);

      await apiRequest("/admin/assignments/teacher-class/remove", {
        method: "PUT",
        body: JSON.stringify({
          classId,
        }),
      });

      showMessage("success", "Teacher removed from class.");

      await loadAssignmentData();
    } catch (error) {
      console.error(error);

      showMessage("error", error.message || "Failed to remove teacher.");
    } finally {
      setSubmitting(false);
    }
  };

  /* =====================================================
     REMOVE STUDENT
  ===================================================== */

  const removeStudent = async (studentId) => {
    const confirmed = window.confirm("Remove this student from the class?");

    if (!confirmed) return;

    try {
      setSubmitting(true);

      await apiRequest("/admin/assignments/student-class/remove", {
        method: "PUT",
        body: JSON.stringify({
          studentId,
        }),
      });

      showMessage("success", "Student removed from class.");

      await loadAssignmentData();
    } catch (error) {
      console.error(error);

      showMessage("error", error.message || "Failed to remove student.");
    } finally {
      setSubmitting(false);
    }
  };

  /* =====================================================
     REMOVE SUBJECT
  ===================================================== */

  const removeSubject = async (subjectId) => {
    const confirmed = window.confirm("Remove this subject assignment?");

    if (!confirmed) return;

    try {
      setSubmitting(true);

      await apiRequest("/admin/assignments/subject/remove", {
        method: "PUT",
        body: JSON.stringify({
          subjectId,
        }),
      });

      showMessage("success", "Subject assignment removed.");

      await loadAssignmentData();
    } catch (error) {
      console.error(error);

      showMessage("error", error.message || "Failed to remove subject.");
    } finally {
      setSubmitting(false);
    }
  };

  /* =====================================================
     SEARCH
  ===================================================== */

  const filteredTeacherAssignments = useMemo(() => {
    const search = teacherSearch.trim().toLowerCase();

    return classes
      .filter((item) => item.teacher)
      .filter((item) => {
        if (!search) return true;

        const teacher = item.teacher;

        return (
          teacher?.name?.toLowerCase().includes(search) ||
          teacher?.email?.toLowerCase().includes(search) ||
          teacher?.employeeId?.toLowerCase().includes(search) ||
          item.name?.toLowerCase().includes(search)
        );
      });
  }, [classes, teacherSearch]);

  const filteredStudents = useMemo(() => {
    const search = studentSearch.trim().toLowerCase();

    return students
      .filter((student) => student.classId)
      .filter((student) => {
        if (!search) return true;

        return (
          student.name?.toLowerCase().includes(search) ||
          student.email?.toLowerCase().includes(search) ||
          student.rollNumber?.toLowerCase().includes(search) ||
          student.className?.toLowerCase().includes(search) ||
          student.classId?.name?.toLowerCase().includes(search)
        );
      });
  }, [students, studentSearch]);

  const filteredSubjects = useMemo(() => {
    const search = subjectSearch.trim().toLowerCase();

    return subjects
      .filter((subject) => subject.teacher && subject.classId)
      .filter((subject) => {
        if (!search) return true;

        return (
          subject.name?.toLowerCase().includes(search) ||
          subject.code?.toLowerCase().includes(search) ||
          subject.teacher?.name?.toLowerCase().includes(search) ||
          subject.classId?.name?.toLowerCase().includes(search)
        );
      });
  }, [subjects, subjectSearch]);

  /* =====================================================
     COUNTS
  ===================================================== */

  const assignedTeacherCount = classes.filter((item) => item.teacher).length;

  const assignedStudentCount = students.filter((item) => item.classId).length;

  const assignedSubjectCount = subjects.filter(
    (item) => item.teacher && item.classId,
  ).length;

  /* =====================================================
     LOADING
  ===================================================== */

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-70px)] items-center justify-center bg-slate-50 p-6">
        <div className="text-center">
          <RefreshCw className="mx-auto mb-4 h-9 w-9 animate-spin text-blue-600" />

          <h2 className="font-semibold text-slate-800">
            Loading Assignments...
          </h2>

          <p className="mt-1 text-sm text-slate-500">Please wait.</p>
        </div>
      </div>
    );
  }

  /* =====================================================
     UI
  ===================================================== */

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      {/* =================================================
          HEADER
      ================================================= */}

      <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-3 text-white shadow-sm">
              <UserCheck className="h-6 w-6" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Assignments
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage teachers, students, subjects and classes.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={loadAssignmentData}
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* =================================================
          MESSAGE
      ================================================= */}

      {message.text && (
        <div
          className={`mb-6 flex items-center gap-3 rounded-xl border px-4 py-3 ${
            message.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0" />
          )}

          <span className="text-sm font-medium">{message.text}</span>
        </div>
      )}

      {/* =================================================
          STAT CARDS
      ================================================= */}

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Teachers"
          value={teachers.length}
          icon={<GraduationCap className="h-6 w-6" />}
          bg="bg-blue-50"
          text="text-blue-600"
        />

        <StatCard
          title="Students"
          value={students.length}
          icon={<Users className="h-6 w-6" />}
          bg="bg-emerald-50"
          text="text-emerald-600"
        />

        <StatCard
          title="Classes"
          value={classes.length}
          icon={<School className="h-6 w-6" />}
          bg="bg-purple-50"
          text="text-purple-600"
        />

        <StatCard
          title="Subjects"
          value={subjects.length}
          icon={<BookOpen className="h-6 w-6" />}
          bg="bg-orange-50"
          text="text-orange-600"
        />
      </div>

      {/* =================================================
          ASSIGNMENT FORMS
      ================================================= */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* =================================================
            TEACHER → CLASS
        ================================================= */}

        <AssignmentFormCard
          icon={<GraduationCap className="h-5 w-5" />}
          title="Teacher → Class"
          description="Assign a teacher as class teacher."
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        >
          <form onSubmit={handleTeacherClassSubmit} className="space-y-5">
            <SelectField
              label="Select Teacher"
              value={teacherClassForm.teacherId}
              onChange={(e) =>
                setTeacherClassForm({
                  ...teacherClassForm,
                  teacherId: e.target.value,
                })
              }
            >
              <option value="">Select Teacher</option>

              {teachers.map((teacher) => (
                <option key={teacher._id} value={teacher._id}>
                  {teacher.name}
                  {teacher.employeeId ? ` (${teacher.employeeId})` : ""}
                </option>
              ))}
            </SelectField>

            <SelectField
              label="Select Class"
              value={teacherClassForm.classId}
              onChange={(e) =>
                setTeacherClassForm({
                  ...teacherClassForm,
                  classId: e.target.value,
                })
              }
            >
              <option value="">Select Class</option>

              {classes.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                  {item.room ? ` - Room ${item.room}` : ""}
                </option>
              ))}
            </SelectField>

            <SubmitButton
              disabled={submitting}
              color="blue"
              icon={<UserCheck className="h-4 w-4" />}
            >
              {submitting ? "Assigning..." : "Assign Teacher"}
            </SubmitButton>
          </form>
        </AssignmentFormCard>

        {/* =================================================
            STUDENT → CLASS
        ================================================= */}

        <AssignmentFormCard
          icon={<UserRound className="h-5 w-5" />}
          title="Student → Class"
          description="Assign a student to a class."
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        >
          <form onSubmit={handleStudentClassSubmit} className="space-y-5">
            <SelectField
              label="Select Student"
              value={studentClassForm.studentId}
              onChange={(e) =>
                setStudentClassForm({
                  ...studentClassForm,
                  studentId: e.target.value,
                })
              }
            >
              <option value="">Select Student</option>

              {students.map((student) => (
                <option key={student._id} value={student._id}>
                  {student.name}
                  {student.rollNumber ? ` (${student.rollNumber})` : ""}
                </option>
              ))}
            </SelectField>

            <SelectField
              label="Select Class"
              value={studentClassForm.classId}
              onChange={(e) =>
                setStudentClassForm({
                  ...studentClassForm,
                  classId: e.target.value,
                })
              }
            >
              <option value="">Select Class</option>

              {classes.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </SelectField>

            <SubmitButton
              disabled={submitting}
              color="emerald"
              icon={<UserCheck className="h-4 w-4" />}
            >
              {submitting ? "Assigning..." : "Assign Student"}
            </SubmitButton>
          </form>
        </AssignmentFormCard>

        {/* =================================================
            TEACHER → SUBJECT → CLASS
        ================================================= */}

        <AssignmentFormCard
          icon={<BookOpen className="h-5 w-5" />}
          title="Teacher → Subject → Class"
          description="Assign a subject teacher to a class."
          iconBg="bg-orange-50"
          iconColor="text-orange-600"
        >
          <form onSubmit={handleSubjectSubmit} className="space-y-5">
            <SelectField
              label="Select Teacher"
              value={subjectForm.teacherId}
              onChange={(e) =>
                setSubjectForm({
                  ...subjectForm,
                  teacherId: e.target.value,
                })
              }
            >
              <option value="">Select Teacher</option>

              {teachers.map((teacher) => (
                <option key={teacher._id} value={teacher._id}>
                  {teacher.name}
                </option>
              ))}
            </SelectField>

            <SelectField
              label="Select Subject"
              value={subjectForm.subjectId}
              onChange={(e) =>
                setSubjectForm({
                  ...subjectForm,
                  subjectId: e.target.value,
                })
              }
            >
              <option value="">Select Subject</option>

              {subjects.map((subject) => (
                <option key={subject._id} value={subject._id}>
                  {subject.name} ({subject.code})
                </option>
              ))}
            </SelectField>

            <SelectField
              label="Select Class"
              value={subjectForm.classId}
              onChange={(e) =>
                setSubjectForm({
                  ...subjectForm,
                  classId: e.target.value,
                })
              }
            >
              <option value="">Select Class</option>

              {classes.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </SelectField>

            <SubmitButton
              disabled={submitting}
              color="orange"
              icon={<BookOpen className="h-4 w-4" />}
            >
              {submitting ? "Assigning..." : "Assign Subject"}
            </SubmitButton>
          </form>
        </AssignmentFormCard>
      </div>

      {/* =================================================
          TEACHER CLASS ASSIGNMENTS
      ================================================= */}

      <SectionCard
        title="Teacher Class Assignments"
        description="Teachers currently assigned to classes."
        count={assignedTeacherCount}
        search={teacherSearch}
        setSearch={setTeacherSearch}
        placeholder="Search teacher or class..."
      >
        {filteredTeacherAssignments.length === 0 ? (
          <EmptyState message="No teacher-class assignments found." />
        ) : (
          <TableWrapper>
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  <Th>Teacher</Th>
                  <Th>Employee ID</Th>
                  <Th>Class</Th>
                  <Th>Room</Th>
                  <Th align="right">Action</Th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredTeacherAssignments.map((classItem) => (
                  <tr
                    key={classItem._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <PersonCell
                        name={classItem.teacher?.name || "Unknown"}
                        email={classItem.teacher?.email || ""}
                        avatarColor="blue"
                      />
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {classItem.teacher?.employeeId || "-"}
                    </td>

                    <td className="px-5 py-4">
                      <Badge color="blue">{classItem.name}</Badge>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {classItem.room || "-"}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <RemoveButton
                        disabled={submitting}
                        onClick={() => removeTeacher(classItem._id)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrapper>
        )}
      </SectionCard>

      {/* =================================================
          STUDENT CLASS ASSIGNMENTS
      ================================================= */}

      <SectionCard
        title="Student Class Assignments"
        description="Students currently assigned to classes."
        count={assignedStudentCount}
        search={studentSearch}
        setSearch={setStudentSearch}
        placeholder="Search student, roll no..."
      >
        {filteredStudents.length === 0 ? (
          <EmptyState message="No student-class assignments found." />
        ) : (
          <TableWrapper>
            <table className="w-full min-w-[800px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  <Th>Student</Th>
                  <Th>Roll Number</Th>
                  <Th>Class</Th>
                  <Th>Phone</Th>
                  <Th align="right">Action</Th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((student) => (
                  <tr
                    key={student._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <PersonCell
                        name={student.name}
                        email={student.email}
                        avatarColor="emerald"
                      />
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                      {student.rollNumber || "-"}
                    </td>

                    <td className="px-5 py-4">
                      <Badge color="emerald">
                        {student.classId?.name ||
                          student.className ||
                          "Unknown"}
                      </Badge>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {student.phone || "-"}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <RemoveButton
                        disabled={submitting}
                        onClick={() => removeStudent(student._id)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrapper>
        )}
      </SectionCard>

      {/* =================================================
          SUBJECT ASSIGNMENTS
      ================================================= */}

      <SectionCard
        title="Subject Assignments"
        description="Subjects assigned to teachers and classes."
        count={assignedSubjectCount}
        search={subjectSearch}
        setSearch={setSubjectSearch}
        placeholder="Search subject, teacher..."
      >
        {filteredSubjects.length === 0 ? (
          <EmptyState message="No subject assignments found." />
        ) : (
          <TableWrapper>
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  <Th>Subject</Th>
                  <Th>Code</Th>
                  <Th>Teacher</Th>
                  <Th>Class</Th>
                  <Th align="right">Action</Th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredSubjects.map((subject) => (
                  <tr
                    key={subject._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-orange-50 p-2.5">
                          <BookOpen className="h-5 w-5 text-orange-600" />
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {subject.name}
                          </p>

                          {subject.description && (
                            <p className="max-w-xs truncate text-xs text-slate-500">
                              {subject.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <Badge color="orange">{subject.code}</Badge>
                    </td>

                    <td className="px-5 py-4">
                      <PersonCell
                        name={subject.teacher?.name || "Unknown"}
                        email={subject.teacher?.email || ""}
                        avatarColor="orange"
                      />
                    </td>

                    <td className="px-5 py-4">
                      <Badge color="purple">
                        {subject.classId?.name ||
                          subject.className ||
                          "Unknown"}
                      </Badge>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <RemoveButton
                        disabled={submitting}
                        onClick={() => removeSubject(subject._id)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrapper>
        )}
      </SectionCard>

      {/* =================================================
          RELATION INFO
      ================================================= */}

      <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex gap-3">
          <div className="mt-0.5 shrink-0">
            <ArrowRight className="h-5 w-5 text-blue-600" />
          </div>

          <div>
            <h3 className="font-bold text-blue-900">Assignment Structure</h3>

            <p className="mt-2 text-sm leading-6 text-blue-800">
              Admin assigns teachers to classes, students to classes, and
              teachers to subjects/classes. Teachers will then automatically see
              students belonging to their assigned classes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({ title, value, icon, bg, text }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
        </div>

        <div className={`rounded-xl p-3 ${bg} ${text}`}>{icon}</div>
      </div>
    </div>
  );
}

/* =========================================================
   FORM CARD
========================================================= */

function AssignmentFormCard({
  icon,
  title,
  description,
  iconBg,
  iconColor,
  children,
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5">
        <div className="flex items-start gap-3">
          <div className={`rounded-xl p-3 ${iconBg} ${iconColor}`}>{icon}</div>

          <div>
            <h2 className="font-bold text-slate-900">{title}</h2>

            <p className="mt-1 text-xs text-slate-500">{description}</p>
          </div>
        </div>
      </div>

      <div className="p-5">{children}</div>
    </div>
  );
}

/* =========================================================
   SELECT
========================================================= */

function SelectField({ label, value, onChange, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <select
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        {children}
      </select>
    </div>
  );
}

/* =========================================================
   SUBMIT BUTTON
========================================================= */

function SubmitButton({ children, disabled, color, icon }) {
  const colors = {
    blue: "bg-blue-600 hover:bg-blue-700",
    emerald: "bg-emerald-600 hover:bg-emerald-700",
    orange: "bg-orange-600 hover:bg-orange-700",
  };

  return (
    <button
      type="submit"
      disabled={disabled}
      className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${colors[color]}`}
    >
      {icon}
      {children}
    </button>
  );
}

/* =========================================================
   SECTION CARD
========================================================= */

function SectionCard({
  title,
  description,
  count,
  search,
  setSearch,
  placeholder,
  children,
}) {
  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-slate-900">{title}</h2>

            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
              {count}
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {children}
    </div>
  );
}

/* =========================================================
   TABLE
========================================================= */

function TableWrapper({ children }) {
  return <div className="overflow-x-auto">{children}</div>;
}

function Th({ children, align }) {
  return (
    <th
      className={`px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-500 ${
        align === "right" ? "text-right" : "text-left"
      }`}
    >
      {children}
    </th>
  );
}

/* =========================================================
   PERSON CELL
========================================================= */

function PersonCell({ name, email, avatarColor = "blue" }) {
  const colors = {
    blue: "bg-blue-100 text-blue-700",
    emerald: "bg-emerald-100 text-emerald-700",
    orange: "bg-orange-100 text-orange-700",
  };

  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${colors[avatarColor]}`}
      >
        {name?.charAt(0)?.toUpperCase() || "U"}
      </div>

      <div className="min-w-0">
        <p className="truncate font-semibold text-slate-800">{name}</p>

        {email && <p className="truncate text-xs text-slate-500">{email}</p>}
      </div>
    </div>
  );
}

/* =========================================================
   BADGE
========================================================= */

function Badge({ children, color = "blue" }) {
  const colors = {
    blue: "bg-blue-50 text-blue-700",
    emerald: "bg-emerald-50 text-emerald-700",
    orange: "bg-orange-50 text-orange-700",
    purple: "bg-purple-50 text-purple-700",
  };

  return (
    <span
      className={`inline-flex rounded-lg px-3 py-1.5 text-sm font-semibold ${colors[color]}`}
    >
      {children}
    </span>
  );
}

/* =========================================================
   REMOVE BUTTON
========================================================= */

function RemoveButton({ onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Trash2 className="h-4 w-4" />
      Remove
    </button>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState({ message }) {
  return (
    <div className="flex min-h-32 items-center justify-center px-5 py-10 text-center">
      <div>
        <Users className="mx-auto mb-3 h-8 w-8 text-slate-300" />

        <p className="text-sm font-medium text-slate-500">{message}</p>
      </div>
    </div>
  );
}

export default Assignments;
