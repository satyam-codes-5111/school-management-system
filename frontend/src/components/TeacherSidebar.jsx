import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UserCircle,
  LogOut,
  GraduationCap,
  X,
  Users,
  School,
  BookOpen,
  CalendarCheck,
  Award,
} from "lucide-react";

function TeacherSidebar({ isOpen, setIsOpen }) {
  const navigate = useNavigate();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/teacher",
      icon: LayoutDashboard,
    },
    {
      name: "My Profile",
      path: "/teacher/profile",
      icon: UserCircle,
    },

    {
      name: "My Students",
      path: "/teacher/students",
      icon: Users,
    },

    {
      name: "My Classes",
      path: "/teacher/classes",
      icon: School,
    },
    {
      name: "My Subjects",
      path: "/teacher/subjects",
      icon: BookOpen,
    },
    {
      name: "Take Attendance",
      path: "/teacher/attendance",
      icon: CalendarCheck,
    },
    {
      name: "Attendance History",
      path: "/teacher/attendance-history",
      icon: CalendarCheck,
    },
    {
      name: "Enter Marks",
      path: "/teacher/enter-marks",
      icon: GraduationCap,
    },
    {
      name: "Marks History",
      path: "/teacher/marks-history",
      icon: Award,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50 flex h-screen w-64
          flex-col border-r border-slate-200 bg-white
          transition-transform duration-300
          lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800">
              <GraduationCap size={23} className="text-white" />
            </div>

            <div>
              <h1 className="text-base font-bold text-slate-800">School SMS</h1>

              <p className="text-xs text-slate-500">Teacher Panel</p>
            </div>
          </div>

          {/* Mobile Close */}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Main Menu
          </p>

          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/teacher"}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `
                    flex items-center gap-3 rounded-xl px-3 py-3
                    text-sm font-medium transition
                    ${
                      isActive
                        ? "bg-slate-800 text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }
                    `
                  }
                >
                  <Icon size={19} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Logout */}
        <div className="border-t border-slate-200 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default TeacherSidebar;
