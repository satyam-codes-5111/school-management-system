import React, { useEffect, useState } from "react";
import {
  GraduationCap,
  Users,
  School,
  BookOpen,
  CalendarCheck,
  IndianRupee,
  ArrowUpRight,
  UserPlus,
  RefreshCw,
} from "lucide-react";

import { getAuthHeader } from "../utils/auth";

const DashboardAdmin = () => {
  const [dashboard, setDashboard] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalClasses: 0,
    totalSubjects: 0,
    totalFees: 0,
    totalAttendance: 0,
  });

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ========================================
  // LOAD DASHBOARD DATA
  // ========================================

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://localhost:5000/api/dashboard", {
        method: "GET",
        headers: getAuthHeader(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load dashboard");
      }

      if (!data.success || !data.data) {
        throw new Error("Invalid dashboard response");
      }

      setDashboard({
        totalStudents: data.data.totalStudents || 0,
        totalTeachers: data.data.totalTeachers || 0,
        totalClasses: data.data.totalClasses || 0,
        totalSubjects: data.data.totalSubjects || 0,
        totalFees: data.data.totalFees || 0,
        totalAttendance: data.data.totalAttendance || 0,
      });
    } catch (error) {
      console.error("Dashboard Error:", error);
      setError(error.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // LOAD RECENT USERS
  // ========================================

  const loadUsers = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/admin/users", {
        method: "GET",
        headers: getAuthHeader(),
      });

      const data = await response.json();

      if (response.ok) {
        setUsers(data.users || []);
      }
    } catch (error) {
      console.error("Users Error:", error);
    }
  };

  // ========================================
  // LOAD ALL
  // ========================================

  const loadAllData = async () => {
    await Promise.all([loadDashboard(), loadUsers()]);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // ========================================
  // DASHBOARD CARDS
  // ========================================

  const stats = [
    {
      title: "Total Students",
      value: dashboard.totalStudents,
      icon: GraduationCap,
      link: "/admin/students",
    },
    {
      title: "Total Teachers",
      value: dashboard.totalTeachers,
      icon: Users,
      link: "/admin/teachers",
    },
    {
      title: "Total Classes",
      value: dashboard.totalClasses,
      icon: School,
      link: "/admin/classes",
    },
    {
      title: "Total Subjects",
      value: dashboard.totalSubjects,
      icon: BookOpen,
      link: "/admin/subjects",
    },
  ];

  // ========================================
  // UI
  // ========================================

  return (
    <div className="space-y-6">
      {/* ================================= */}
      {/* HEADER */}
      {/* ================================= */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>

          <p className="mt-1 text-sm text-slate-500">
            Welcome to your school administration dashboard.
          </p>
        </div>

        <button
          onClick={loadAllData}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* ================================= */}
      {/* ERROR */}
      {/* ================================= */}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          <strong>Dashboard Error:</strong> {error}
        </div>
      )}

      {/* ================================= */}
      {/* STAT CARDS */}
      {/* ================================= */}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon size={24} />
                </div>

                <a href={item.link}>
                  <ArrowUpRight
                    size={20}
                    className="text-slate-300 hover:text-blue-600"
                  />
                </a>
              </div>

              <p className="mt-5 text-sm text-slate-500">{item.title}</p>

              <h2 className="mt-1 text-3xl font-bold text-slate-800">
                {loading ? "..." : item.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* ================================= */}
      {/* SCHOOL OVERVIEW */}
      {/* ================================= */}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                School Overview
              </h2>

              <p className="text-sm text-slate-500">
                Current system statistics
              </p>
            </div>

            <School className="text-blue-600" />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {/* Attendance */}

            <div className="rounded-xl bg-blue-50 p-5">
              <CalendarCheck className="text-blue-600" />

              <p className="mt-3 text-sm text-slate-500">Attendance Records</p>

              <h3 className="mt-1 text-2xl font-bold text-slate-800">
                {loading ? "..." : dashboard.totalAttendance}
              </h3>
            </div>

            {/* Fees */}

            <div className="rounded-xl bg-green-50 p-5">
              <IndianRupee className="text-green-600" />

              <p className="mt-3 text-sm text-slate-500">Fee Records</p>

              <h3 className="mt-1 text-2xl font-bold text-slate-800">
                {loading ? "..." : dashboard.totalFees}
              </h3>
            </div>

            {/* Active Users */}

            <div className="rounded-xl bg-purple-50 p-5">
              <UserPlus className="text-purple-600" />

              <p className="mt-3 text-sm text-slate-500">Active Users</p>

              <h3 className="mt-1 text-2xl font-bold text-slate-800">
                {loading ? "..." : users.length}
              </h3>
            </div>
          </div>
        </div>

        {/* ================================= */}
        {/* RECENT USERS */}
        {/* ================================= */}

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800">Recent Users</h2>

          <div className="mt-5 space-y-4">
            {users.slice(0, 5).map((user) => (
              <div key={user._id} className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
                  {user.name?.charAt(0)?.toUpperCase()}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {user.name}
                  </p>

                  <p className="text-xs text-slate-500">{user.role}</p>
                </div>
              </div>
            ))}

            {users.length === 0 && !loading && (
              <p className="text-sm text-slate-500">No users found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardAdmin;


