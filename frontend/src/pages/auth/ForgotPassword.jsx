import { useState } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MzuniLogo from "../../assets/mzuni.png";
import { forgotPassword } from "../../services/authService";



export const ForgotPassword = () => {
  const [registrationNumber, setRegistrationNumber] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await forgotPassword(registrationNumber.trim());

      console.log(response);

      navigate("/login", {
        state: {
          message:
            "If an account exists for this registration number, a password reset email has been sent.",
        },
      });
    } catch (error) {
      console.error("Password reset request failed:", error);

      alert(
        error.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    }
  };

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
              Forgot Password?
            </h2>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Enter your registration number and we'll help you reset your
              password.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="registrationNumber"
                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Registration Number
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
                />

                <input
                  id="registrationNumber"
                  type="text"
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  placeholder="e.g. BICT3824"
                  className="w-full rounded-xl border border-gray-300 dark:border-white/10 bg-gray-50 dark:bg-gray-950 py-3.5 pl-12 pr-4 text-sm text-gray-900 dark:text-white outline-none transition placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-green-600 dark:focus:border-yellow-500 focus:ring-1 focus:ring-green-600/20 dark:focus:ring-yellow-500/20"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-green-800 py-3.5 text-sm font-bold text-white transition hover:bg-green-700 active:scale-[0.99] dark:bg-yellow-500 dark:text-gray-950 dark:hover:bg-yellow-400"
            >
              Continue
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
