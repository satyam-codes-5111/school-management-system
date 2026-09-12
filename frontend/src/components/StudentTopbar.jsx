import React, { useState } from "react";
import {
  Menu,
  Bell,
  UserRound,
  ChevronDown,
  LogOut,
} from "lucide-react";

const StudentTopbar = ({ setSidebarOpen }) => {
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b bg-white px-4 shadow-sm sm:px-6">
      {/* Left */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(true)}
          className="rounded-xl p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
        >
          <Menu size={24} />
        </button>

        <div>
          <h2 className="text-lg font-bold text-gray-800">
            Student Dashboard
          </h2>

          <p className="hidden text-xs text-gray-400 sm:block">
            Manage your academic information
          </p>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Notification */}
        <button className="relative rounded-xl p-2.5 text-gray-600 hover:bg-gray-100">
          <Bell size={21} />

          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
        </button>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-gray-100"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
              <UserRound size={21} />
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold text-gray-800">
                Rahul Kumar
              </p>

              <p className="text-xs text-gray-400">
                Student
              </p>
            </div>

            <ChevronDown
              size={17}
              className="hidden text-gray-400 sm:block"
            />
          </button>

          {/* Dropdown */}
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border bg-white shadow-lg">
              <div className="border-b px-4 py-3">
                <p className="font-semibold text-gray-800">
                  Rahul Kumar
                </p>

                <p className="text-xs text-gray-500">
                  rahul@example.com
                </p>
              </div>

              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default StudentTopbar;