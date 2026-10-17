
import { useState } from "react";
import { ArrowLeft, Lock, Eye, EyeOff, CheckCircle } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import MzuniLogo from "../../assets/mzuni.png";
import { resetPassword } from "../../services/authService";

export const ResetPassword = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (!token) {
            setError(
                "This password reset link is invalid or missing."
            );
            return;
        }

        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            await resetPassword(token, password);

            setSuccess(true);
        } catch (error) {
            console.error("Password reset failed:", error);

            setError(
                error.response?.data?.message ||
                "Unable to reset your password. The link may have expired."
            );
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-300 transition-colors duration-300 flex items-center justify-center px-4 py-8">
                <div className="w-full max-w-sm">
                    <div className="rounded-2xl border-2 border-gray-200 dark:border-white/10 bg-white dark:bg-gray-900 p-6 shadow-2xl sm:p-8 transition-colors duration-300">
                        <div className="flex items-center justify-center mt-6">
                            <img
                                src={MzuniLogo}
                                className="size-24"
                                alt="Mzuzu University Logo"
                            />
                        </div>

                        <div className="mt-8 text-center">
                            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-green-100 dark:bg-yellow-500/10">
                                <CheckCircle
                                    size={34}
                                    className="text-green-700 dark:text-yellow-400"
                                />
                            </div>

                            <h2 className="mt-5 text-2xl font-bold text-gray-900 dark:text-white">
                                Password Reset
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                Your password has been successfully reset.
                                You can now sign in using your new password.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => navigate("/login")}
                            className="mt-8 w-full rounded-xl bg-green-800 py-3.5 text-sm font-bold text-white transition hover:bg-green-700 active:scale-[0.99] dark:bg-yellow-500 dark:text-gray-950 dark:hover:bg-yellow-400"
                        >
                            Back to Sign In
                        </button>
                    </div>

                    <p className="mt-6 text-center text-xs text-gray-500">
                        © {new Date().getFullYear()} Frank Sadalaki
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-300 transition-colors duration-300 flex items-center justify-center px-4 py-8">
            <div className="w-full max-w-sm">
                <div className="rounded-2xl border-2 border-gray-200 dark:border-white/10 bg-white dark:bg-gray-900 p-6 shadow-2xl sm:p-8 transition-colors duration-300">

                    <div className="flex items-center justify-center mt-6">
                        <img
                            src={MzuniLogo}
                            className="size-24"
                            alt="Mzuzu University Logo"
                        />
                    </div>

                    <div className="mt-6 mb-8 text-center">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Reset Password
                        </h2>

                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                            Enter your new password below.
                        </p>
                    </div>

                    {error && (
                        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
                            {error}
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >
                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                            >
                                New Password
                            </label>

                            <div className="relative">
                                <Lock
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
                                />

                                <input
                                    id="password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    placeholder="Enter new password"
                                    className="w-full rounded-xl border border-gray-300 dark:border-white/10 bg-gray-50 dark:bg-gray-950 py-3.5 pl-12 pr-12 text-sm text-gray-900 dark:text-white outline-none transition placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-green-600 dark:focus:border-yellow-500 focus:ring-1 focus:ring-green-600/20 dark:focus:ring-yellow-500/20"
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
                                >
                                    {showPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="confirmPassword"
                                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                            >
                                Confirm Password
                            </label>

                            <div className="relative">
                                <Lock
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
                                />

                                <input
                                    id="confirmPassword"
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(
                                            e.target.value
                                        )
                                    }
                                    placeholder="Confirm new password"
                                    className="w-full rounded-xl border border-gray-300 dark:border-white/10 bg-gray-50 dark:bg-gray-950 py-3.5 pl-12 pr-12 text-sm text-gray-900 dark:text-white outline-none transition placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-green-600 dark:focus:border-yellow-500 focus:ring-1 focus:ring-green-600/20 dark:focus:ring-yellow-500/20"
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword
                                        )
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-xl bg-green-800 py-3.5 text-sm font-bold text-white transition hover:bg-green-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-yellow-500 dark:text-gray-950 dark:hover:bg-yellow-400"
                        >
                            {loading
                                ? "Resetting Password..."
                                : "Reset Password"}
                        </button>
                    </form>

                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                        className="mt-6 flex w-full items-center justify-center gap-2 text-sm font-medium text-green-700 transition hover:text-green-800 dark:text-yellow-400 dark:hover:text-yellow-300"
                    >
                        <ArrowLeft size={16} />
                        Back to Sign In
                    </button>
                </div>

                <p className="mt-6 text-center text-xs text-gray-500">
                    © {new Date().getFullYear()} Frank Sadalaki
                </p>
            </div>
        </div>
    );
};

