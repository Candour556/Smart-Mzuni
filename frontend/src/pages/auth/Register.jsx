import { useState } from "react";
import {
    Eye,
    EyeOff,
    LockKeyhole,
    UserRound,
    CheckCircle2,
} from "lucide-react";
import { registerUser } from "../../services/authService";
import { useNavigate } from "react-router-dom";
import MzuniLogo from "../../assets/mzuni.png";

export const Register = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [registrationNumber, setRegistrationNumber] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }

        setLoading(true);

        try {
            const data = await registerUser(
                registrationNumber.trim(),
                password
            );

            setSuccess(data.data);

        } catch (error) {
            console.error("REGISTER ERROR:", error);

            const message =
                error.response?.data?.message ||
                "Unable to create your account. Please try again.";

            setError(message);
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-500 transition-colors duration-300 flex items-center justify-center px-4 py-8">
                <div className="w-full max-w-sm">
                    <div className="rounded-2xl border-2 border-gray-200 dark:border-white/10 bg-white dark:bg-gray-900 p-6 shadow-2xl sm:p-8 transition-colors duration-300">

                        <div className="flex flex-col items-center text-center">
                            <CheckCircle2
                                size={44}
                                className="text-green-700"
                            />

                            <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-gray-300">
                                Registration successful
                            </h2>

                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-500">
                                Please check your Mzuni institutional email
                                to verify your account.
                            </p>

                            <div className="mt-4 w-full rounded-xl border border-gray-300 dark:border-white/10 bg-gray-50 dark:bg-gray-950 px-4 py-3 text-sm text-gray-700 dark:text-gray-400">
                                {success.email}
                            </div>

                            <button
                                type="button"
                                onClick={() => navigate("/login")}
                                className="mt-8 w-full rounded-xl bg-green-800 py-3.5 text-sm font-bold text-gray-200
                                transition hover:bg-green-700 active:scale-[0.99]"
                            >
                                Go to Sign In
                            </button>
                        </div>

                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-500 transition-colors duration-300 flex items-center justify-center px-4 py-8">

            <div className="w-full max-w-sm">
                <div className="rounded-2xl border-2 border-gray-200 dark:border-white/10 bg-white dark:bg-gray-900 p-6 shadow-2xl sm:p-8 transition-colors duration-300">

                    <div className="flex items-center justify-center mt-4">
                        <img src={MzuniLogo} className="size-24" alt="Logo" />
                    </div>

                    <div className="mb-8 mt-6 flex justify-center">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Create your account
                        </h2>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {error && (
                            <div className="rounded-xl border border-red-200 dark:border-red-800/20 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-gray-500">
                                {error}
                            </div>
                        )}

                        <div>
                            <div className="relative">
                                <UserRound
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
                                />

                                <input
                                    id="registrationNumber"
                                    type="text"
                                    value={registrationNumber}
                                    onChange={(e) =>
                                        setRegistrationNumber(e.target.value)
                                    }
                                    placeholder="registration number"
                                    className="w-full rounded-xl border border-gray-300 dark:border-white/10 bg-gray-50 dark:bg-gray-950 py-3.5 pl-12 pr-4 text-sm
                                     text-gray-900 dark:text-gray-500 outline-none transition placeholder:text-gray-400 dark:placeholder:text-gray-500
                                     focus:border-green-600 dark:focus:border-gray-600 focus:ring-1 focus:ring-green-600/20 dark:focus:ring-gray-500"
                                    required
                                />
                            </div>
                            <p className="mt-2 font-medium pl-1 text-xs text-gray-500 dark:text-gray-600">
                                Must match your official Mzuni student
                                registration number.
                            </p>
                        </div>

                        <div>
                            <div className="relative">
                                <LockKeyhole
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
                                />

                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    placeholder="password"
                                    className="w-full rounded-xl border border-gray-300 dark:border-white/10 bg-gray-50 dark:bg-gray-950 py-3.5 pl-12 pr-12 text-sm text-gray-900 dark:text-gray-500 
                                    outline-none transition placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-green-600 dark:focus:border-gray-500
                                    focus:ring-1 focus:ring-green-600/20 dark:focus:ring-gray-500"
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 transition hover:text-gray-600 dark:hover:text-gray-600"
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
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
                            <div className="relative">
                                <LockKeyhole
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
                                />

                                <input
                                    id="confirmPassword"
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(e.target.value)
                                    }
                                    placeholder="confirm password"
                                    className="w-full rounded-xl border border-gray-300 dark:border-white/10 bg-gray-50 dark:bg-gray-950 py-3.5 pl-12 pr-12 text-sm text-gray-900 dark:text-gray-500 
                                    outline-none transition placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-green-600 dark:focus:border-gray-500
                                    focus:ring-1 focus:ring-green-600/20 dark:focus:ring-gray-500"
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 transition hover:text-gray-600 dark:hover:text-gray-600"
                                    aria-label={
                                        showConfirmPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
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
                            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-green-800 py-3.5 text-x font-bold
                             text-gray-200 transition hover:bg-green-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60">
                            {loading ? "Creating account..." : "Create Account"}
                        </button>

                    </form>

                    <div className="mt-10 border-t border-gray-200 dark:border-white/10 pt-6 text-center">
                        <p className="text-sm text-gray-500">
                            Already have an account?{" "}
                            <a
                                href="/login"
                                className="font-medium text-green-700 hover:text-green-600"
                            >
                                Sign in
                            </a>
                        </p>
                    </div>

                </div>

                <p className="mt-6 text-center text-xs text-gray-500">
                    © {new Date().getFullYear()} Frank Sadalaki
                </p>

            </div>
        </div>
    );
};