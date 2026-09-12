import React, { useEffect, useState } from "react";
import {
  Users,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  Loader2,
} from "lucide-react";

const API = "http://localhost:5000/api";

function TeacherDashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    students: 0,
    subjects: 0,
    attendance: 0,
    classes: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("user");
      }
    }

    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await fetch(`${API}/teacher/dashboard`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStats({
          students: data.data?.students || data.students || 0,
          subjects: data.data?.subjects || data.subjects || 0,
          attendance: data.data?.attendance || data.attendance || 0,
          classes: data.data?.classes || data.classes || 0,
        });
      }
    } catch (error) {
      console.error("Teacher Dashboard Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      title: "My Students",
      value: stats.students,
      icon: Users,
      description: "Students assigned to you",
    },
    {
      title: "My Subjects",
      value: stats.subjects,
      icon: BookOpen,
      description: "Subjects you teach",
    },
    {
      title: "Attendance",
      value: `${stats.attendance}%`,
      icon: CalendarCheck,
      description: "Overall attendance",
    },
    {
      title: "My Classes",
      value: stats.classes,
      icon: ClipboardList,
      description: "Assigned classes",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">
          Teacher Dashboard
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Welcome back,{" "}
          <span className="font-semibold text-slate-700">
            {user?.name || "Teacher"}
          </span>
        </p>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-[250px] items-center justify-center">
          <div className="flex items-center gap-2 text-slate-600">
            <Loader2 className="animate-spin" size={22} />
            Loading dashboard...
          </div>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        {card.title}
                      </p>

                      <h2 className="mt-2 text-3xl font-bold text-slate-800">
                        {card.value}
                      </h2>
                    </div>

                    <div className="rounded-xl bg-slate-100 p-3">
                      <Icon size={24} className="text-slate-700" />
                    </div>
                  </div>

                  <p className="mt-4 text-xs text-slate-400">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Teacher Information */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-semibold text-slate-800">
                My Information
              </h2>

              <div className="space-y-4">
                <InfoRow label="Name" value={user?.name} />
                <InfoRow label="Email" value={user?.email} />
                <InfoRow label="Role" value={user?.role} />
                <InfoRow label="Subject" value={user?.subject} />
                <InfoRow
                  label="Qualification"
                  value={user?.qualification}
                />
                <InfoRow label="Phone" value={user?.phone} />
              </div>
            </div>

            {/* Quick Actions */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-semibold text-slate-800">
                Quick Actions
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href="/teacher/profile"
                  className="rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50"
                >
                  <p className="font-semibold text-slate-800">
                    My Profile
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    View and update profile
                  </p>
                </a>

                <button
                  type="button"
                  onClick={fetchDashboard}
                  className="rounded-xl border border-slate-200 p-4 text-left transition hover:bg-slate-50"
                >
                  <p className="font-semibold text-slate-800">
                    Refresh Data
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Reload dashboard information
                  </p>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
      <span className="text-sm text-slate-500">{label}</span>

      <span className="text-right text-sm font-medium text-slate-800">
        {value || "Not available"}
      </span>
    </div>
  );
}

export default TeacherDashboard;