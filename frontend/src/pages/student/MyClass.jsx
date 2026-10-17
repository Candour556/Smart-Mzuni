import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    School,
    Users,
    AlertCircle,
    GraduationCap,
    ArrowRight,
    User,
} from "lucide-react";
import { getMyClass } from "../../services/studentService";
import { DashboardLayout } from "../../layouts/DashboardLayout";

export const MyClass = () => {
    const navigate = useNavigate();

    const [classData, setClassData] = useState(null);
    const [classmates, setClassmates] = useState([]);
    const [assigned, setAssigned] = useState(true);
    const [loading, setLoading] = useState(true);
    const [profileMissing, setProfileMissing] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadClass = async () => {
            try {
                setLoading(true);
                setError("");
                setProfileMissing(false);

                const result = await getMyClass();

                if (result?.success) {
                    setAssigned(result.data.assigned);
                    setClassData(result.data.class);
                    setClassmates(result.data.classmates || []);
                }
            } catch (err) {
                if (err?.response?.status === 404) {
                    setProfileMissing(true);
                } else {
                    console.error("Failed to load class:", err);
                    setError(
                        err?.response?.data?.message ||
                            "Unable to connect to the server."
                    );
                }
            } finally {
                setLoading(false);
            }
        };

        loadClass();
    }, []);

    return (
        <DashboardLayout
            activeLabel="My Class"
            pageTitle="MY CLASS"
            pageSubtitle="Your class and classmates."
        >
            <div className="mt-36">

                {loading ? (
                    <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-green-600 dark:border-gray-700 dark:border-t-green-500" />
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Loading your class...
                        </p>
                    </div>
                ) : error ? (
                    <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/30">
                        <AlertCircle size={22} className="shrink-0 text-red-500" />
                        <div>
                            <h3 className="font-semibold text-red-800 dark:text-red-300">
                                Unable to load your class
                            </h3>
                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                {error}
                            </p>
                        </div>
                    </div>
                ) : profileMissing ? (
                    <div className="flex flex-col gap-4 rounded-2xl border border-yellow-600/30 bg-yellow-50 p-5 shadow-sm dark:border-yellow-500/20 dark:bg-yellow-900/10 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-yellow-500/20 text-yellow-600 dark:text-yellow-500">
                                <GraduationCap size={22} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-950 dark:text-white">
                                    Academic profile not completed
                                </h3>
                                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                    Complete your profile so we can match you
                                    to your class.
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => navigate("/profile")}
                            className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold
                            text-gray-100 transition hover:bg-green-800 dark:bg-green-900/40 dark:text-yellow-500 dark:hover:bg-green-700"
                        >
                            Complete Profile
                            <ArrowRight size={16} />
                        </button>
                    </div>
                ) : !assigned ? (
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center transition-colors dark:border-gray-700 dark:bg-gray-900">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                            <School size={25} className="text-gray-400 dark:text-gray-500" />
                        </div>
                        <h3 className="font-semibold text-gray-800 dark:text-white">
                            No class assigned yet
                        </h3>
                        <p className="mx-auto mt-1 max-w-sm text-sm text-gray-500 dark:text-gray-400">
                            A class for your programme and year of study
                            hasn't been set up yet. Check back later.
                        </p>
                    </div>
                ) : (
                    <>
                        <section className="mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                            <div className="flex items-center gap-4 bg-green-700 p-6 dark:bg-green-900/40">
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white dark:bg-black/20 dark:text-yellow-500">
                                    <School size={26} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">
                                        {classData?.class_name}
                                    </h2>
                                    <p className="mt-1 text-sm font-medium text-green-100 dark:text-gray-300">
                                        {classData?.programme_name} · Year {classData?.year_of_study}
                                    </p>
                                </div>
                            </div>
                            <div className="p-6">
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Faculty
                                </p>
                                <p className="mt-1 text-sm font-semibold text-gray-950 dark:text-white">
                                    {classData?.faculty_name}
                                </p>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                            <div className="mb-4 flex items-center gap-2">
                                <Users size={18} className="text-green-700 dark:text-yellow-500" />
                                <h3 className="text-lg font-bold text-gray-950 dark:text-white">
                                    Classmates
                                </h3>
                                <span className="ml-auto text-sm text-gray-500 dark:text-gray-400">
                                    {classmates.length}
                                </span>
                            </div>

                            {classmates.length > 0 ? (
                                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {classmates.map((mate) => (
                                        <div
                                            key={mate.student_id}
                                            className="flex items-center gap-3 py-3"
                                        >
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-yellow-500">
                                                <User size={16} />
                                            </div>
                                            <p className="text-sm font-semibold text-gray-950 dark:text-white">
                                                {mate.registration_number}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                                    You're the only student in this class so far.
                                </p>
                            )}
                        </section>
                    </>
                )}

            </div>
        </DashboardLayout>
    );
};