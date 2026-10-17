import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {ArrowRight } from "lucide-react";
import MzuniLogo from "../../assets/mzuni.png"

import {getProgrammes,createMyStudentProfile,} from "../../services/studentService";

const LEVELS = [
    { value: 1, label: "Year 1" },
    { value: 2, label: "Year 2" },
    { value: 3, label: "Year 3" },
    { value: 4, label: "Year 4" },
    { value: 5, label: "Year 5" },
];

const AcademicSelect = ({
    label,
    name,
    value,
    onChange,
    options,
    placeholder,
    loading = false,
}) => {
    return (
        <div>
            <label
                htmlFor={name}
                className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-200"
            >
                {label}
            </label>

            <select
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                required
                disabled={loading}
                className="
                    w-full
                    rounded-xl
                    border border-gray-300
                    dark:border-gray-700
                    bg-white dark:bg-gray-900
                    text-gray-900 dark:text-white
                    px-4 py-3
                    outline-none
                    transition
                    focus:border-green-600
                    focus:ring-2
                    focus:ring-green-600/20
                    disabled:opacity-60
                    disabled:cursor-not-allowed
                "
            >
                <option value="">
                    {loading ? "Loading programmes..." : placeholder}
                </option>

                {options.map((option) => (
                    <option
                        key={option.value}
                        value={option.value}
                    >
                        {option.label}
                    </option>
                ))}
            </select>
        </div>
    );
};

export const StudentAcademicSetup = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        programme: "",
        level: "",
    });

    const [programmes, setProgrammes] = useState([]);
    const [loadingProgrammes, setLoadingProgrammes] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadProgrammes = async () => {
            try {
                setLoadingProgrammes(true);
                setError("");

                const response = await getProgrammes();

                if (response.success) {
                    const programmeOptions = response.data.map(
                        (programme) => ({
                            value: programme.programme_id,
                            label: programme.programme_name,
                        })
                    );

                    setProgrammes(programmeOptions);
                } else {
                    setError(
                        response.message ||
                        "Failed to load programmes."
                    );
                }
            } catch (error) {
                console.error(
                    "Error loading programmes:",
                    error
                );

                setError(
                    error.response?.data?.message ||
                    "Unable to load programmes. Please try again."
                );
            } finally {
                setLoadingProgrammes(false);
            }
        };

        loadProgrammes();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!formData.programme || !formData.level) {
            setError(
                "Please complete all academic details."
            );
            return;
        }

        setError("");
        setIsSubmitting(true);

        try {
            const response = await createMyStudentProfile(
                Number(formData.programme),
                Number(formData.level)
            );

            if (!response.success) {
                setError(
                    response.message ||
                    "Failed to save academic profile."
                );
                return;
            }

            navigate("/student", {
                replace: true,
            });
        } catch (error) {
            console.error(
                "Error saving academic profile:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Unable to save your academic profile. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-950 transition-colors duration-300 flex items-center justify-center px-4 py-8">
            <div className="w-full max-w-lg">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center mt-12">
                        <img src={MzuniLogo} className="size-30" alt="Logo" />
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                        Complete Your Academic Profile
                    </h1>

                    <p className="mt-2 text-sm sm:text-base text-gray-600 dark:text-gray-400">
                        Tell us about your current academic programme so we
                        can personalize your Smart Mzuni experience.
                    </p>
                </div>

                {/* Form */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 p-6 sm:p-8">
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6"
                    >
                        <AcademicSelect
                            label="Programme"
                            name="programme"
                            value={formData.programme}
                            onChange={handleChange}
                            options={programmes}
                            placeholder="Select your programme"
                            loading={loadingProgrammes}
                        />

                        <AcademicSelect
                            label="Level of Study"
                            name="level"
                            value={formData.level}
                            onChange={handleChange}
                            options={LEVELS}
                            placeholder="Select your level"
                        />

                        {error && (
                            <div
                                role="alert"
                                className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-400"
                            >
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={
                                loadingProgrammes ||
                                isSubmitting
                            }
                            className="
                                w-full
                                flex
                                items-center
                                justify-center
                                gap-2
                                rounded-xl
                                bg-green-600
                                hover:bg-green-700
                                disabled:bg-gray-400
                                disabled:cursor-not-allowed
                                text-white
                                font-semibold
                                px-5
                                py-3
                                transition
                                duration-200
                                focus:outline-none
                                focus:ring-2
                                focus:ring-green-600
                                focus:ring-offset-2
                                dark:focus:ring-offset-gray-900
                            "
                        >
                            {isSubmitting
                                ? "Saving..."
                                : "Continue"}

                            {!isSubmitting && (
                                <ArrowRight size={20} />
                            )}
                        </button>
                    </form>
                </div>

                {/* Footer */}
                <p className="text-center text-xs text-gray-500 dark:text-gray-500 mt-6">
                    You can update your academic information later from your
                    profile settings.
                </p>
            </div>
        </div>
    );
};