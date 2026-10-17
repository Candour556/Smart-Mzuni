import {
  Home,
  User,
  Bell,
  School,
  BookOpen,
  Users,
  Megaphone,
  Settings,
  LogOut,
  ChevronDown,
  Sun,
  Moon,
  LayoutDashboard,
  UserCog,
  Inbox,
  Landmark,
} from "lucide-react";
import { RiMenu3Line } from "react-icons/ri";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import MzuniLogo from "../assets/mzuni.png";

// ==========================================
// NAVIGATION BY ROLE
//
// Single source of truth for each role's sidebar.
// path: null = page not built yet (shown, not clickable).
// Update `path` here as each page gets built.
// ==========================================

export const studentPersonalNavItems = (dashboardLabel = "Dashboard") => [
  { label: dashboardLabel, icon: Home, path: "/student" },
  { label: "Profile", icon: User, path: "/profile" },
  { label: "Notices", icon: Bell, path: "/notices" },
  { label: "My Class", icon: School, path: "/my-class" },
  { label: "My Programme", icon: BookOpen, path: "/my-programme" },
  { label: "Leadership", icon: Users, path: "/leadership" },
  { label: "Announcements", icon: Megaphone, path: "/announcements" },
];

export const studentNavItems = [
    ...studentPersonalNavItems("Dashboard"),
    { label: "Settings", icon: Settings, path: "/settings" },
];

export const srcNavItems = [
  { label: "Overview", icon: LayoutDashboard, path: "/src" },
  { label: "Requests", icon: Inbox, path: "/src/requests" },
  ...studentPersonalNavItems("My Dashboard"),
];

export const adminNavItems = [
  { label: "Overview", icon: LayoutDashboard, path: "/admin" },
  { label: "Students", icon: Users, path: "/manage-students" },
  { label: "Faculties", icon: Landmark, path: "/manage-faculties" },
  { label: "Programmes", icon: BookOpen, path: "/manage-programmes" },
  { label: "Classes", icon: School, path: "/manage-classes" },
  { label: "Users", icon: UserCog, path: "/manage-users" },
  ...studentPersonalNavItems("My Dashboard"),
];

export const getNavItemsForRole = (roleName) => {
  if (roleName === "Administrator") {
    return adminNavItems;
  }

  if (roleName === "SRC Member") {
    return srcNavItems;
  }

  return studentNavItems;
};

export const DashboardLayout = ({
  activeLabel,
  pageTitle = "WELCOME TO MZUNI NOTICE BOARD",
  pageSubtitle = "Stay updated with what's happening at Mzuzu University.",
  hasNotifications = false,
  navItems,
  children,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  const registrationNumber = user?.registration_number || "Student";
  const roleName = user?.role_name || "Student";
  const items = navItems || getNavItemsForRole(user?.role_name);
  const initials = registrationNumber.substring(0, 1).toUpperCase();

  useEffect(() => {
    localStorage.setItem("theme", darkMode ? "dark" : "light");
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const toggleTheme = () => {
    setDarkMode((previous) => !previous);
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const handleNavClick = (item) => {
    if (item.path) {
      navigate(item.path);
    }
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${darkMode ? "bg-gray-950" : "bg-gray-100"}`}
    >
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-4 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div
        className={`fixed top-0 left-0 right-0 h-12 z-[90] transition-colors duration-300 ${darkMode ? "bg-gray-950" : "bg-gray-100"}`}
      />

      <aside
        className={`fixed left-8 top-8 bottom-3 z-100 flex flex-col rounded-2xl border shadow-2xl transition-all
                     ${darkMode ? "bg-gray-900 border-white/10" : "bg-white border-gray-300"} duration-300 ease-in-out shadow-black/30
                     ${sidebarOpen ? "translate-x-0 w-64" : "-translate-x-[110%] w-64 lg:translate-x-0 lg:w-20"}`}
      >
        <div className="relative flex h-24 shrink-0 items-center px-4">
          <div
            className={`flex items-center gap-3 transition-all duration-300 ${sidebarOpen ? "justify-start" : "w-full justify-center"}`}
          >
            <img
              src={MzuniLogo}
              alt="Mzuzu University Logo"
              className=" h-12 w-12 shrink-0 object-contain"
            />
            <div
              className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${
                sidebarOpen
                  ? "max-w-[170px] translate-x-0 opacity-100"
                  : "max-w-0 -translate-x-2 opacity-0"
              }`}
            >
              <h3
                className={`text-sm font-bold leading-tight ${darkMode ? "text-white" : "text-gray-950"}`}
              >
                MZUZU UNIVERSITY
              </h3>
              <span
                className={`text-lg font-bold ${darkMode ? "text-white" : "text-gray-950"}`}
              >
                NOTICE BOARD
              </span>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            className={`absolute -right-4 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full shadow-lg
                                 transition duration-200 ${darkMode ? "bg-green-900/40 text-yellow-500 " : "bg-green-700 text-gray-100"}
                                  hover:scale-100 cursor-pointer font-medium`}
          >
            <RiMenu3Line className="transition-transform duration-300" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4">
          <div className="space-y-2">
            {items.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.path &&
                (location.pathname === item.path ||
                  (item.path !== "/src" &&
                    location.pathname.startsWith(`${item.path}/`)));

              return (
                <button
                  key={item.label}
                  title={sidebarOpen ? undefined : item.label}
                  onClick={() => handleNavClick(item)}
                  className={`group flex w-full items-center rounded-xl py-3 text-sm font-medium transition-all duration-300
                                        ${
                                          sidebarOpen
                                            ? "justify-start gap-2 px-4"
                                            : "justify-center px-0"
                                        }
                                        ${
                                          isActive
                                            ? "bg-green-700 text-gray-100 shadow-sm dark:bg-green-900/40 dark:text-yellow-500 dark:shadow-lg"
                                            : "text-gray-800 hover:bg-green-100 hover:text-green-400 dark:text-gray-400 dark:hover:bg-green-900/40 dark:hover:text-green-400"
                                        }
                                    `}
                >
                  <Icon
                    size={20}
                    className="shrink-0 transition-transform duration-200 group-hover:scale-110"
                  />

                  <span
                    className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${
                      sidebarOpen
                        ? "max-w-[150px] opacity-100"
                        : "max-w-0 opacity-0"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        <button
          onClick={handleLogout}
          title={sidebarOpen ? undefined : "Logout"}
          className={`text-red-600 hover:border-red-900/50 hover:bg-red-950 hover:text-red-300
                                 mb-12 py-3 text-sm font-medium transition-all duration-300  group flex w-full items-center rounded-xl 
                                 ${sidebarOpen ? "justify-start gap-2 px-4" : "justify-center px-0"}`}
        >
          <LogOut
            size={20}
            className="shrink-0 transition-transform duration-200 group-hover:scale-110"
          />
          <span
            className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${sidebarOpen ? "max-w-[150px] opacity-100" : "max-w-0 opacity-0"}`}
          >
            Logout
          </span>
        </button>
      </aside>

      <main
        className={`min-h-screen transition-all duration-300 ease-in-out lg:mr-8 ${sidebarOpen ? "lg:ml-[316px]" : "lg:ml-[140px]"}`}
      >
        <header
          className={`fixed top-8 left-6 z-[100] border rounded-2xl h-auto lg:h-32 backdrop-blur-md transition-all duration-300 ease-in-out
                    ${sidebarOpen ? "lg:left-[316px] lg:right-8" : "lg:left-[140px] lg:right-8"} ${darkMode ? "bg-gray-900 border-white/10" : "bg-white border-gray-300"}
                     `}
        >
          <div className="flex items-center justify-between p-5 lg:px-6 lg:py-4 h-full">
            <div className="hidden lg:block">
              <h1 className="text-xl font-bold text-gray-950 dark:text-white">
                {pageTitle}
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                {pageSubtitle}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleTheme}
                aria-label={
                  darkMode ? "Switch to light mode" : "Switch to dark mode"
                }
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-700
                                                text-yellow-500 transition duration-200 hover:scale-105 dark:bg-gray-800 dark:text-yellow-400"
              >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <button
                onClick={() => navigate("/notices")}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-green-700 text-gray-100 transition
                                            dark:bg-gray-800 dark:text-yellow-500 dark:hover:bg-gray-700"
              >
                <Bell size={20} />
                {hasNotifications && (
                  <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-white dark:bg-yellow-500" />
                )}
              </button>
              <div className="hidden items-center gap-3 sm:flex">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-700 text-gray-100 dark:bg-green-900/40 text-sm font-bold dark:text-yellow-500">
                  {initials}
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-bold text-gray-950 dark:text-white">
                    {registrationNumber}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                    {roleName}
                  </p>
                </div>
                <ChevronDown
                  size={18}
                  className="text-gray-950 dark:text-gray-500"
                />
              </div>
            </div>
          </div>
        </header>

        <div className="p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
};
