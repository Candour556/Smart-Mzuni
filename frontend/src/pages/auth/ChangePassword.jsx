
import {
    ArrowLeft,
    Eye,
    EyeOff,
    Lock,
    ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "../../layouts/DashboardLayout";

export const ChangePassword = () => {
    const navigate = useNavigate();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showCurrentPassword, setShowCurrentPassword] =
        useState(false);

    const [showNewPassword, setShowNewPassword] =
        useState(false);

    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const [error, setError] = useState("");

    const handleSubmit = (event) => {
        event.preventDefault();

        setError("");

        if (!currentPassword || !newPassword || !confirmPassword) {
            setError("Please fill in all password fields.");
            return;
        }

        if (newPassword.length < 8) {
            setError(
                "Your new password must be at least 8 characters long."
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("The new passwords do not match.");
            return;
        }

        // Backend password-change API will be connected here.
        console.log("Password change submitted");

        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");

        navigate("/settings");
    };

    return (
        <DashboardLayout
            activeLabel="Settings"
            pageTitle="CHANGE PASSWORD"
            pageSubtitle="Update your Smart Mzuni account password."
        >
            <div className="mt-36 max-w-2xl pb-10">

                {/* BACK BUTTON */}
                <button
                    type="button"
                    onClick={() => navigate("/settings")}
                    className="mb-5 flex items-center gap-2
                    text-sm font-semibold
                    text-gray-600 transition
                    hover:text-green-700
                    dark:text-gray-400
                    dark:hover:text-yellow-500"
                >
                    <ArrowLeft size={17} />
                    Back to Settings
                </button>

                <section
                    className="overflow-hidden rounded-2xl border
                    border-gray-200 bg-white shadow-sm
                    dark:border-gray-800 dark:bg-gray-900"
                >
                    {/* HEADER */}
                    <div
                        className="border-b border-gray-100 p-6
                        dark:border-gray-800"
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className="flex h-10 w-10 items-center
                                justify-center rounded-xl
                                bg-green-100 text-green-700
                                dark:bg-green-900/30
                                dark:text-yellow-500"
                            >
                                <ShieldCheck size={20} />
                            </div>

                            <div>
                                <h2
                                    className="font-bold
                                    text-gray-950
                                    dark:text-white"
                                >
                                    Change Password
                                </h2>

                                <p
                                    className="text-sm
                                    text-gray-500
                                    dark:text-gray-400"
                                >
                                    Keep your account secure with a
                                    strong password.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* FORM */}
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5 p-6"
                    >
                        {error && (
                            <div
                                className="rounded-xl border
                                border-red-200 bg-red-50
                                px-4 py-3 text-sm
                                font-medium text-red-600
                                dark:border-red-900/50
                                dark:bg-red-950/20
                                dark:text-red-400"
                            >
                                {error}
                            </div>
                        )}

                        <PasswordField
                            label="Current Password"
                            value={currentPassword}
                            onChange={setCurrentPassword}
                            visible={showCurrentPassword}
                            onToggle={() =>
                                setShowCurrentPassword(
                                    (previous) => !previous
                                )
                            }
                        />

                        <PasswordField
                            label="New Password"
                            value={newPassword}
                            onChange={setNewPassword}
                            visible={showNewPassword}
                            onToggle={() =>
                                setShowNewPassword(
                                    (previous) => !previous
                                )
                            }
                        />

                        <PasswordField
                            label="Confirm New Password"
                            value={confirmPassword}
                            onChange={setConfirmPassword}
                            visible={showConfirmPassword}
                            onToggle={() =>
                                setShowConfirmPassword(
                                    (previous) => !previous
                                )
                            }
                        />

                        <div
                            className="rounded-xl border
                            border-gray-200 bg-gray-50 p-4
                            dark:border-gray-700
                            dark:bg-gray-800/50"
                        >
                            <p
                                className="text-sm font-semibold
                                text-gray-800 dark:text-gray-200"
                            >
                                Password requirements
                            </p>

                            <ul
                                className="mt-2 space-y-1
                                text-sm text-gray-500
                                dark:text-gray-400"
                            >
                                <li>• At least 8 characters</li>
                                <li>• Use a strong, unique password</li>
                                <li>• Do not share your password with anyone</li>
                            </ul>
                        </div>

                        <button
                            type="submit"
                            className="flex w-full items-center
                            justify-center gap-2 rounded-xl
                            bg-green-700 px-5 py-3
                            font-semibold text-white
                            transition hover:bg-green-800
                            focus:outline-none focus:ring-2
                            focus:ring-green-600
                            focus:ring-offset-2
                            dark:bg-yellow-500
                            dark:text-gray-950
                            dark:hover:bg-yellow-400
                            dark:focus:ring-yellow-500
                            dark:focus:ring-offset-gray-900"
                        >
                            <Lock size={18} />
                            Update Password
                        </button>
                    </form>
                </section>
            </div>
        </DashboardLayout>
    );
};

const PasswordField = ({
    label,
    value,
    onChange,
    visible,
    onToggle,
}) => {
    return (
        <div>
            <label
                className="mb-2 block text-sm font-semibold
                text-gray-800 dark:text-gray-200"
            >
                {label}
            </label>

            <div className="relative">
                <Lock
                    size={18}
                    className="absolute left-4 top-1/2
                    -translate-y-1/2
                    text-gray-400"
                />

                <input
                    type={visible ? "text" : "password"}
                    value={value}
                    onChange={(event) =>
                        onChange(event.target.value)
                    }
                    className="w-full rounded-xl border
                    border-gray-200 bg-white
                    py-3 pl-11 pr-12
                    text-gray-950 outline-none
                    transition
                    placeholder:text-gray-400
                    focus:border-green-600
                    focus:ring-2 focus:ring-green-600/20
                    dark:border-gray-700
                    dark:bg-gray-800
                    dark:text-white
                    dark:focus:border-yellow-500
                    dark:focus:ring-yellow-500/20"
                    placeholder={`Enter ${label.toLowerCase()}`}
                />

                <button
                    type="button"
                    onClick={onToggle}
                    aria-label={
                        visible
                            ? `Hide ${label}`
                            : `Show ${label}`
                    }
                    className="absolute right-3 top-1/2
                    -translate-y-1/2 rounded-lg p-2
                    text-gray-400 transition
                    hover:text-gray-700
                    dark:hover:text-gray-200"
                >
                    {visible ? (
                        <EyeOff size={18} />
                    ) : (
                        <Eye size={18} />
                    )}
                </button>
            </div>
        </div>
    );
};
