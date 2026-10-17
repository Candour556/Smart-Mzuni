
import {
    Bell,
    Check,
    ChevronRight,
    Lock,
    LogOut,
    Moon,
    Shield,
    Sun,
    User,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { DashboardLayout } from "../../layouts/DashboardLayout";

export const Settings = () => {
    const { user, logout } = useAuth();
    const { theme, changeTheme } = useTheme();
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState({
        notices: true,
        announcements: true,
        academic: true,
    });

    const toggleNotification = (key) => {
        setNotifications((previous) => ({
            ...previous,
            [key]: !previous[key],
        }));
    };

    const handleLogout = () => {
        logout();
    };

    const handleChangePassword = () => {
        navigate("/change-password");
    };

    return (
        <DashboardLayout
            activeLabel="Settings"
            pageTitle="SETTINGS"
            pageSubtitle="Manage your account, appearance, and notifications."
        >
            <div className="mt-36 max-w-4xl space-y-6 pb-10">

                {/* ACCOUNT */}
                <section
                    className="overflow-hidden rounded-2xl border
                    border-gray-200 bg-white shadow-sm
                    dark:border-gray-800 dark:bg-gray-900"
                >
                    <div
                        className="border-b border-gray-100 p-6
                        dark:border-gray-800"
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className="flex h-10 w-10 items-center
                                justify-center rounded-xl bg-green-100
                                text-green-700 dark:bg-green-900/30
                                dark:text-yellow-500"
                            >
                                <User size={20} />
                            </div>

                            <div>
                                <h2 className="font-bold text-gray-950 dark:text-white">
                                    Account
                                </h2>

                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Your Smart Mzuni account information.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="divide-y divide-gray-100 dark:divide-gray-800">
                        <div className="flex items-center justify-between gap-4 p-5">
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                    Registration Number
                                </p>

                                <p className="mt-1 font-semibold text-gray-950 dark:text-white">
                                    {user?.registration_number || "Not available"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 p-5">
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                    Role
                                </p>

                                <p className="mt-1 font-semibold uppercase text-gray-950 dark:text-white">
                                    {user?.role_name || "STUDENT"}
                                </p>
                            </div>
                        </div>

                        {/* CHANGE PASSWORD */}
                        <button
                            type="button"
                            onClick={handleChangePassword}
                            className="flex w-full items-center justify-between
                            p-5 text-left transition hover:bg-gray-50
                            dark:hover:bg-gray-800/50"
                        >
                            <div className="flex items-center gap-3">
                                <Lock
                                    size={18}
                                    className="text-gray-500 dark:text-gray-400"
                                />

                                <div>
                                    <p className="font-semibold text-gray-950 dark:text-white">
                                        Change Password
                                    </p>

                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Update your account password.
                                    </p>
                                </div>
                            </div>

                            <ChevronRight
                                size={20}
                                className="text-gray-400"
                            />
                        </button>
                    </div>
                </section>

                {/* APPEARANCE */}
                <section
                    className="overflow-hidden rounded-2xl border
                    border-gray-200 bg-white shadow-sm
                    dark:border-gray-800 dark:bg-gray-900"
                >
                    <div
                        className="border-b border-gray-100 p-6
                        dark:border-gray-800"
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className="flex h-10 w-10 items-center
                                justify-center rounded-xl bg-green-100
                                text-green-700 dark:bg-green-900/30
                                dark:text-yellow-500"
                            >
                                <Sun size={20} />
                            </div>

                            <div>
                                <h2 className="font-bold text-gray-950 dark:text-white">
                                    Appearance
                                </h2>

                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Choose how Smart Mzuni looks.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-3 p-5 sm:grid-cols-3">

                        {/* LIGHT */}
                        <button
                            type="button"
                            onClick={() => changeTheme("light")}
                            className={`relative flex items-center gap-3
                            rounded-xl border p-4 text-left transition
                            ${
                                theme === "light"
                                    ? "border-green-600 bg-green-50 dark:border-green-500 dark:bg-green-900/20"
                                    : "border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600"
                            }`}
                        >
                            <Sun
                                size={20}
                                className="text-yellow-500"
                            />

                            <span className="font-semibold text-gray-950 dark:text-white">
                                Light
                            </span>

                            {theme === "light" && (
                                <Check
                                    size={17}
                                    className="ml-auto text-green-600 dark:text-yellow-500"
                                />
                            )}
                        </button>

                        {/* DARK */}
                        <button
                            type="button"
                            onClick={() => changeTheme("dark")}
                            className={`relative flex items-center gap-3
                            rounded-xl border p-4 text-left transition
                            ${
                                theme === "dark"
                                    ? "border-green-600 bg-green-50 dark:border-green-500 dark:bg-green-900/20"
                                    : "border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600"
                            }`}
                        >
                            <Moon
                                size={20}
                                className="text-green-700 dark:text-yellow-500"
                            />

                            <span className="font-semibold text-gray-950 dark:text-white">
                                Dark
                            </span>

                            {theme === "dark" && (
                                <Check
                                    size={17}
                                    className="ml-auto text-green-600 dark:text-yellow-500"
                                />
                            )}
                        </button>

                        {/* SYSTEM */}
                        <button
                            type="button"
                            onClick={() => changeTheme("system")}
                            className={`relative flex items-center gap-3
                            rounded-xl border p-4 text-left transition
                            ${
                                theme === "system"
                                    ? "border-green-600 bg-green-50 dark:border-green-500 dark:bg-green-900/20"
                                    : "border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600"
                            }`}
                        >
                            <Shield
                                size={20}
                                className="text-gray-500 dark:text-gray-400"
                            />

                            <span className="font-semibold text-gray-950 dark:text-white">
                                System
                            </span>

                            {theme === "system" && (
                                <Check
                                    size={17}
                                    className="ml-auto text-green-600 dark:text-yellow-500"
                                />
                            )}
                        </button>
                    </div>
                </section>

                {/* NOTIFICATIONS */}
                <section
                    className="overflow-hidden rounded-2xl border
                    border-gray-200 bg-white shadow-sm
                    dark:border-gray-800 dark:bg-gray-900"
                >
                    <div
                        className="border-b border-gray-100 p-6
                        dark:border-gray-800"
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className="flex h-10 w-10 items-center
                                justify-center rounded-xl bg-green-100
                                text-green-700 dark:bg-green-900/30
                                dark:text-yellow-500"
                            >
                                <Bell size={20} />
                            </div>

                            <div>
                                <h2 className="font-bold text-gray-950 dark:text-white">
                                    Notifications
                                </h2>

                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Choose which updates you want to receive.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="divide-y divide-gray-100 dark:divide-gray-800">
                        <NotificationRow
                            title="University Notices"
                            description="Receive important university notices."
                            enabled={notifications.notices}
                            onToggle={() =>
                                toggleNotification("notices")
                            }
                        />

                        <NotificationRow
                            title="Announcements"
                            description="Receive new student announcements."
                            enabled={notifications.announcements}
                            onToggle={() =>
                                toggleNotification("announcements")
                            }
                        />

                        <NotificationRow
                            title="Academic Updates"
                            description="Receive updates related to your programme and class."
                            enabled={notifications.academic}
                            onToggle={() =>
                                toggleNotification("academic")
                            }
                        />
                    </div>
                </section>

                {/* SECURITY */}
                <section
                    className="overflow-hidden rounded-2xl border
                    border-gray-200 bg-white shadow-sm
                    dark:border-gray-800 dark:bg-gray-900"
                >
                    <div
                        className="border-b border-gray-100 p-6
                        dark:border-gray-800"
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className="flex h-10 w-10 items-center
                                justify-center rounded-xl bg-green-100
                                text-green-700 dark:bg-green-900/30
                                dark:text-yellow-500"
                            >
                                <Shield size={20} />
                            </div>

                            <div>
                                <h2 className="font-bold text-gray-950 dark:text-white">
                                    Security
                                </h2>

                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Manage your account security.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="p-5">
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center justify-between
                            rounded-xl border border-red-200 p-4
                            text-left transition hover:bg-red-50
                            dark:border-red-900/50
                            dark:hover:bg-red-950/20"
                        >
                            <div className="flex items-center gap-3">
                                <LogOut
                                    size={19}
                                    className="text-red-500"
                                />

                                <div>
                                    <p className="font-semibold text-red-600 dark:text-red-400">
                                        Logout
                                    </p>

                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Sign out of your Smart Mzuni account.
                                    </p>
                                </div>
                            </div>

                            <ChevronRight
                                size={20}
                                className="text-gray-400"
                            />
                        </button>
                    </div>
                </section>
            </div>
        </DashboardLayout>
    );
};

const NotificationRow = ({
    title,
    description,
    enabled,
    onToggle,
}) => {
    return (
        <div className="flex items-center justify-between gap-5 p-5">
            <div className="min-w-0">
                <p className="font-semibold text-gray-950 dark:text-white">
                    {title}
                </p>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {description}
                </p>
            </div>

            <button
                type="button"
                onClick={onToggle}
                aria-label={`Toggle ${title}`}
                aria-pressed={enabled}
                className={`relative flex h-7 w-12 shrink-0
                items-center rounded-full p-1
                transition-all duration-200
                focus:outline-none focus:ring-2
                focus:ring-green-600
                focus:ring-offset-2
                dark:focus:ring-offset-gray-900
                ${
                    enabled
                        ? "bg-green-700 shadow-sm shadow-green-700/30 dark:bg-yellow-500 dark:shadow-yellow-500/20"
                        : "bg-gray-300 dark:bg-gray-700"
                }`}
            >
                <span
                    className={`flex h-5 w-5 items-center
                    justify-center rounded-full bg-white
                    shadow-md transition-transform duration-200
                    ${
                        enabled
                            ? "translate-x-5"
                            : "translate-x-0"
                    }`}
                >
                    {enabled && (
                        <span
                            className="h-1.5 w-1.5 rounded-full
                            bg-green-700 dark:bg-yellow-500"
                        />
                    )}
                </span>
            </button>
        </div>
    );
};

