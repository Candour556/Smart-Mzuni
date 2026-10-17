import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
    CheckCircle2,
    XCircle,
    Loader2,
    MailQuestion,
} from "lucide-react";
import { verifyEmail, resendVerification } from "../../services/authService";
import MzuniLogo from "../../assets/mzuni.png";

export const VerifyEmail = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get("token");

    const [status, setStatus] = useState("verifying");
    const [message, setMessage] = useState("");

    const [registrationNumber, setRegistrationNumber] = useState("");
    const [resendLoading, setResendLoading] = useState(false);
    const [resendMessage, setResendMessage] = useState("");
    const [resendError, setResendError] = useState("");

    useEffect(() => {
        const runVerification = async () => {
            if (!token) {
                setStatus("error");
                setMessage("This verification link is missing a token.");
                return;
            }

            try {
                const data = await verifyEmail(token);
                setStatus("success");
                setMessage(data.message);
            } catch (error) {
                console.error("VERIFY EMAIL ERROR:", error);

                const backendMessage =
                    error.response?.data?.message ||
                    "This verification link is invalid or has expired.";

                setStatus("error");
                setMessage(backendMessage);
            }
        };

        runVerification();
    }, [token]);

    const handleResend = async (e) => {
        e.preventDefault();

        setResendError("");
        setResendMessage("");
        setResendLoading(true);

        try {
            const data = await resendVerification(
                registrationNumber.trim()
            );
            setResendMessage(data.message);
        } catch (error) {
            console.error("RESEND VERIFICATION ERROR:", error);

            const backendMessage =
                error.response?.data?.message ||
                "Unable to resend the verification email. Please try again.";

            setResendError(backendMessage);
        } finally {
            setResendLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-500 transition-colors duration-300 flex items-center justify-center px-4 py-8">
            <div className="w-full max-w-sm">
                <div className="rounded-2xl border-2 border-gray-200 dark:border-white/10 bg-white dark:bg-gray-900 p-6 shadow-2xl sm:p-8 transition-colors duration-300">

                    <div className="flex items-center justify-center mt-4">
                        <img src={MzuniLogo} className="size-24" alt="Logo" />
                    </div>

                    <div className="mt-8 flex flex-col items-center text-center">

                        {status === "verifying" && (
                            <>
                                <Loader2
                                    size={44}
                                    className="animate-spin text-green-700"
                                />
                                <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-gray-300">
                                    Verifying your email...
                                </h2>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-500">
                                    Please wait a moment.
                                </p>
                            </>
                        )}

                        {status === "success" && (
                            <>
                                <CheckCircle2
                                    size={44}
                                    className="text-green-700"
                                />
                                <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-gray-300">
                                    Email verified
                                </h2>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-500">
                                    {message}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => navigate("/login")}
                                    className="mt-8 w-full rounded-xl bg-green-800 py-3.5 text-sm font-bold text-gray-200
                                    transition hover:bg-green-700 active:scale-[0.99]"
                                >
                                    Go to Sign In
                                </button>
                            </>
                        )}

                        {status === "error" && (
                            <>
                                <XCircle
                                    size={44}
                                    className="text-red-600 dark:text-red-700"
                                />
                                <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-gray-300">
                                    Verification failed
                                </h2>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-500">
                                    {message}
                                </p>

                                <div className="mt-8 w-full border-t border-gray-200 dark:border-white/10 pt-6">
                                    <div className="mb-4 flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                        <MailQuestion size={16} />
                                        <span>Request a new verification link</span>
                                    </div>

                                    <form
                                        onSubmit={handleResend}
                                        className="space-y-3"
                                    >
                                        {resendError && (
                                            <div className="rounded-xl border border-red-200 dark:border-red-800/20 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-gray-500">
                                                {resendError}
                                            </div>
                                        )}

                                        {resendMessage && (
                                            <div className="rounded-xl border border-green-200 dark:border-green-800/20 bg-green-50 dark:bg-green-950/40 px-4 py-3 text-sm text-green-700 dark:text-gray-500">
                                                {resendMessage}
                                            </div>
                                        )}

                                        <input
                                            type="text"
                                            value={registrationNumber}
                                            onChange={(e) =>
                                                setRegistrationNumber(e.target.value)
                                            }
                                            placeholder="registration number"
                                            className="w-full rounded-xl border border-gray-300 dark:border-white/10 bg-gray-50 dark:bg-gray-950 py-3.5 px-4 text-sm
                                            text-gray-900 dark:text-gray-500 outline-none transition placeholder:text-gray-400 dark:placeholder:text-gray-500
                                            focus:border-green-600 dark:focus:border-gray-600 focus:ring-1 focus:ring-green-600/20 dark:focus:ring-gray-500"
                                            required
                                        />

                                        <button
                                            type="submit"
                                            disabled={resendLoading}
                                            className="w-full rounded-xl bg-green-800 py-3.5 text-sm font-bold text-gray-200
                                            transition hover:bg-green-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {resendLoading
                                                ? "Sending..."
                                                : "Resend verification email"}
                                        </button>
                                    </form>
                                </div>
                            </>
                        )}

                    </div>

                </div>

                <p className="mt-6 text-center text-xs text-gray-500">
                    © {new Date().getFullYear()} Frank Sadalaki
                </p>
            </div>
        </div>
    );
};