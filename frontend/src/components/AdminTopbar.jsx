import React, { useEffect, useRef, useState } from "react";
import {
  Menu,
  Search,
  User,
  Settings,
  LogOut,
  ChevronDown,
  X,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

function AdminTopbar({ setIsOpen }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");

  const profileRef = useRef(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Search data
  const searchItems = [
    {
      name: "Dashboard",
      keywords: ["dashboard", "home", "overview"],
      path: "/admin",
    },
    {
      name: "Students",
      keywords: ["student", "students", "pupil"],
      path: "/admin/students",
    },
    {
      name: "Add Student",
      keywords: ["add student", "new student"],
      path: "/admin/students/add",
    },
    {
      name: "Teachers",
      keywords: ["teacher", "teachers", "staff"],
      path: "/admin/teachers",
    },
    {
      name: "Add Teacher",
      keywords: ["add teacher", "new teacher"],
      path: "/admin/teachers/add",
    },
    {
      name: "Classes",
      keywords: ["class", "classes"],
      path: "/admin/classes",
    },
    {
      name: "Subjects",
      keywords: ["subject", "subjects"],
      path: "/admin/subjects",
    },
    {
      name: "Fees",
      keywords: ["fee", "fees", "payment"],
      path: "/admin/fees",
    },
    {
      name: "Attendance",
      keywords: ["attendance", "present", "absent"],
      path: "/admin/attendance",
    },
    {
      name: "Assignments",
      keywords: ["assignment", "assignments"],
      path: "/admin/assignments",
    },
  ];

  const searchResults =
    search.trim().length > 0
      ? searchItems.filter((item) => {
          const value = search.toLowerCase();

          return (
            item.name.toLowerCase().includes(value) ||
            item.keywords.some((keyword) =>
              keyword.toLowerCase().includes(value),
            )
          );
        })
      : [];

  const handleSearch = (e) => {
    e.preventDefault();

    const firstResult = searchResults[0];

    if (firstResult) {
      navigate(firstResult.path);
      setSearch("");
    }
  };

  const handleResultClick = (path) => {
    navigate(path);
    setSearch("");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  const handleProfile = () => {
    setProfileOpen(false);
    navigate("/admin/profile");
  };

  const handleSettings = () => {
    setProfileOpen(false);
    navigate("/admin/settings");
  };

  const isProfilePage = location.pathname === "/admin/profile";

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-200 bg-white">
      <div className="flex h-full items-center justify-between px-4 sm:px-6">
        {/* ================= LEFT ================= */}
        <div className="flex items-center gap-3">
          {/* Mobile Menu */}
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={23} />
          </button>

          {/* Page Title */}
          <div className="hidden lg:block">
            <h1 className="text-lg font-bold text-slate-800">Admin Panel</h1>

            <p className="text-xs text-slate-500">School Management System</p>
          </div>

          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="relative ml-0 hidden md:block lg:ml-8"
          >
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students, teachers, classes..."
              className="h-10 w-64 rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 lg:w-80"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={16} />
              </button>
            )}

            {/* Search Results */}
            {search && (
              <div className="absolute left-0 top-12 z-50 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                {searchResults.length > 0 ? (
                  <div className="max-h-80 overflow-y-auto py-2">
                    {searchResults.map((item) => (
                      <button
                        key={item.path}
                        type="button"
                        onClick={() => handleResultClick(item.path)}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-slate-50"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                          <Search size={15} />
                        </div>

                        <div>
                          <p className="text-sm font-medium text-slate-800">
                            {item.name}
                          </p>

                          <p className="text-xs text-slate-400">
                            Open {item.name}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="px-4 py-6 text-center">
                    <Search size={22} className="mx-auto mb-2 text-slate-300" />

                    <p className="text-sm font-medium text-slate-600">
                      No results found
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Try another keyword
                    </p>
                  </div>
                )}
              </div>
            )}
          </form>
        </div>

        {/* ================= RIGHT ================= */}
        <div className="flex items-center gap-2">
          {/* Mobile Search */}
          <div className="relative md:hidden">
            <button
              type="button"
              onClick={() => {
                const value = prompt("Search admin panel");

                if (!value) return;

                const result = searchItems.find((item) => {
                  const keyword = value.toLowerCase();

                  return (
                    item.name.toLowerCase().includes(keyword) ||
                    item.keywords.some((k) => k.includes(keyword))
                  );
                });

                if (result) {
                  navigate(result.path);
                }
              }}
              className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100"
            >
              <Search size={21} />
            </button>
          </div>

          {/* Divider */}
          <div className="hidden h-8 w-px bg-slate-200 sm:block" />

          {/* ================= ADMIN PROFILE ================= */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen(!profileOpen)}
              className={`flex items-center gap-2 rounded-xl p-1.5 transition ${
                profileOpen || isProfilePage
                  ? "bg-slate-100"
                  : "hover:bg-slate-50"
              }`}
            >
              {/* Avatar */}
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white shadow-sm">
                {(user.name || "Admin").charAt(0).toUpperCase()}
              </div>

              {/* Name */}
              <div className="hidden text-left sm:block">
                <p className="max-w-32 truncate text-sm font-semibold text-slate-800">
                  {user.name || "Administrator"}
                </p>

                <p className="text-xs text-slate-500">Administrator</p>
              </div>

              <ChevronDown
                size={16}
                className={`hidden text-slate-400 transition sm:block ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Profile Dropdown */}
            {profileOpen && (
              <div className="absolute right-0 mt-3 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                {/* Header */}
                <div className="bg-slate-50 px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 text-base font-bold text-white">
                      {(user.name || "Admin").charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800">
                        {user.name || "Administrator"}
                      </p>

                      <p className="truncate text-xs text-slate-500">
                        {user.email || "admin@example.com"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Profile */}
                <button
                  type="button"
                  onClick={handleProfile}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-50"
                >
                  <User size={18} className="text-slate-500" />

                  <span>My Profile</span>
                </button>

                {/* Settings */}
                <button
                  type="button"
                  onClick={handleSettings}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-50"
                >
                  <Settings size={18} className="text-slate-500" />

                  <span>Settings</span>
                </button>

                {/* Logout */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 border-t border-slate-100 px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={18} />

                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default AdminTopbar;
