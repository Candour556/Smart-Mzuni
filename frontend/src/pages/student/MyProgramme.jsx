import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    BookOpen,
    School,
    Users,
    AlertCircle,
    GraduationCap,
    ArrowRight,
    Layers,
} from "lucide-react";
import { getMyProgramme } from "../../services/studentService";
import { DashboardLayout } from "../../layouts/DashboardLayout";

export const MyProgramme = () => {
    const navigate = useNavigate();

    const [programme, setProgramme] = useState(null);
    const [classes, setClasses] = useState([]);
    const [totalStudents, setTotalStudents] = useState(0);
    const [yearBreakdown, setYearBreakdown] = useState({});
    const [loading, setLoading] = useState(true);
    const [profileMissing, setProfileMissing] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadProgramme = async () => {
            try {
                setLoading(true);
                setError("");
                setProfileMissing(false);

                const result = await getMyProgramme();

                if (result?.success) {
                    setProgramme(result.data.programme);
                    setClasses(result.data.classes || []);
                    setTotalStudents(result.data.totalStudents || 0);
                    setYearBreakdown(result.data.yearBreakdown || {});
                }
            } catch (err) {
                if (err?.response?.status === 404) {
                    setProfileMissing(true);
                } else {
                    console.error("Failed to load programme:", err);
                    setError(
                        err?.response?.data?.message ||
                            "Unable to connect to the server."
                    );
                }
            } finally {
                setLoading(false);
            }
        };

        loadProgramme();
    }, []);

    const sortedYears = Object.keys(yearBreakdown)
        .map(Number)
        .sort((a, b) => a - b);

    return (
        <DashboardLayout
            activeLabel="My Programme"
            pageTitle="MY PROGRAMME"
            pageSubtitle="Everything about your programme of study."
        >
            <div className="mt-36">

                {loading ? (
                    <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-green-600 dark:border-gray-700 dark:border-t-green-500" />
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Loading your programme...
                        </p>
                    </div>
                ) : error ? (
                    <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/30">
                        <AlertCircle size={22} className="shrink-0 text-red-500" />
                        <div>
                            <h3 className="font-semibold text-red-800 dark:text-red-300">
                                Unable to load your programme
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
                                    Complete your profile to see your
                                    programme details.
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
                ) : (
                    <>
                        <section className="mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                            <div className="flex items-center gap-4 bg-green-700 p-6 dark:bg-green-900/40">
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white dark:bg-black/20 dark:text-yellow-500">
                                    <BookOpen size={26} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">
                                        {programme?.programme_name}
                                    </h2>
                                    <p className="mt-1 text-sm font-medium text-green-100 dark:text-gray-300">
                                        {programme?.faculty_name}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 divide-x divide-gray-100 dark:divide-gray-800">
                                <div className="p-6 text-center">
                                    <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-yellow-500">
                                        <Users size={17} />
                                    </div>
                                    <p className="text-2xl font-bold text-gray-950 dark:text-white">
                                        {totalStudents}
                                    </p>
                                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                        Total Students
                                    </p>
                                </div>
                                <div className="p-6 text-center">
                                    <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-yellow-500">
                                        <School size={17} />
                                    </div>
                                    <p className="text-2xl font-bold text-gray-950 dark:text-white">
                                        {classes.length}
                                    </p>
                                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                        Year Groups
                                    </p>
                                </div>
                            </div>
                        </section>

                        <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                            <div className="mb-4 flex items-center gap-2">
                                <Layers size={18} className="text-green-700 dark:text-yellow-500" />
                                <h3 className="text-lg font-bold text-gray-950 dark:text-white">
                                    Students by Year
                                </h3>
                            </div>

                            {sortedYears.length > 0 ? (
                                <div className="space-y-3">
                                    {sortedYears.map((year) => {
                                        const count = yearBreakdown[year];
                                        const percent = totalStudents > 0
                                            ? Math.round((count / totalStudents) * 100)
                                            : 0;

                                        return (
                                            <div key={year}>
                                                <div className="mb-1 flex items-center justify-between text-sm">
                                                    <span className="font-medium text-gray-700 dark:text-gray-300">
                                                        Year {year}
                                                    </span>
                                                    <span className="text-gray-500 dark:text-gray-400">
                                                        {count} student{count === 1 ? "" : "s"}
                                                    </span>
                                                </div>
                                                <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                                                    <div
                                                        className="h-full rounded-full bg-green-700 dark:bg-yellow-500"
                                                        style={{ width: `${percent}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                                    No students enrolled yet.
                                </p>
                            )}
                        </section>

                        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                            <div className="mb-4 flex items-center gap-2">
                                <School size={18} className="text-green-700 dark:text-yellow-500" />
                                <h3 className="text-lg font-bold text-gray-950 dark:text-white">
                                    Classes in this Programme
                                </h3>
                            </div>

                            {classes.length > 0 ? (
                                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {classes.map((cls) => (
                                        <div
                                            key={cls.class_id}
                                            className="flex items-center justify-between py-3"
                                        >
                                            <p className="text-sm font-semibold text-gray-950 dark:text-white">
                                                {cls.class_name}
                                            </p>
                                            <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-yellow-500">
                                                Year {cls.year_of_study}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                                    No classes have been set up for this programme yet.
                                </p>
                            )}
                        </section>
                    </>
                )}

            </div>
        </DashboardLayout>
    );
};