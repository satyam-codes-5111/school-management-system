import React, { useState } from "react";
import { Menu, Bell, ChevronDown, UserCircle, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

function TeacherTopbar({ setIsOpen }) {
  const navigate = useNavigate();

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const storedUser = localStorage.getItem("user");

  let user = {};

  try {
    user = storedUser ? JSON.parse(storedUser) : {};
  } catch {
    user = {};
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  const firstLetter = user?.name?.charAt(0)?.toUpperCase() || "T";

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-slate-200 bg-white">
      <div className="flex h-full items-center justify-between px-4 md:px-6">
        {/* Left */}
        <div className="flex items-center gap-3">
          {/* Mobile Menu */}
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Menu size={22} />
          </button>

          <div>
            <h2 className="text-sm font-semibold text-slate-800 md:text-base">
              Teacher Portal
            </h2>

            <p className="hidden text-xs text-slate-400 sm:block">
              School Management System
            </p>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2 md:gap-4">
          {/* Notification */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setUserMenuOpen(false);
              }}
              className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100"
            >
              <Bell size={20} />

              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 top-12 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                <div className="border-b border-slate-100 px-4 py-3">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Notifications
                  </h3>
                </div>

                <div className="px-4 py-6 text-center">
                  <Bell size={25} className="mx-auto mb-2 text-slate-300" />

                  <p className="text-sm text-slate-500">No new notifications</p>
                </div>
              </div>
            )}
          </div>

          {/* User */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setUserMenuOpen(!userMenuOpen);
                setNotificationsOpen(false);
              }}
              className="flex items-center gap-2 rounded-xl px-2 py-1.5 transition hover:bg-slate-100"
            >
              {/* Avatar */}
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-sm font-bold text-white">
                {firstLetter}
              </div>

              <div className="hidden text-left md:block">
                <p className="max-w-[140px] truncate text-sm font-semibold text-slate-800">
                  {user?.name || "Teacher"}
                </p>

                <p className="text-xs text-slate-500">Teacher</p>
              </div>

              <ChevronDown
                size={17}
                className="hidden text-slate-500 md:block"
              />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 top-12 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                {/* User Info */}
                <div className="border-b border-slate-100 px-4 py-3">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {user?.name || "Teacher"}
                  </p>

                  <p className="truncate text-xs text-slate-500">
                    {user?.email || ""}
                  </p>
                </div>

                {/* Profile */}
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    navigate("/teacher/profile");
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-600 hover:bg-slate-50"
                >
                  <UserCircle size={18} />
                  My Profile
                </button>

                {/* Logout */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 border-t border-slate-100 px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default TeacherTopbar;
