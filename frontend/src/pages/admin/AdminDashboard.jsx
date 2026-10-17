import { useEffect, useState } from "react";
import {
    Users,
    BookOpen,
    School,
    Landmark,
    Megaphone,
    Hourglass,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { PendingRequestsQueue } from "../../components/admin/PendingNoticesQueue";
import { getAllStudents, getProgrammes } from "../../services/studentService";
import { getAllClasses } from "../../services/classService";
import { getFaculties } from "../../services/facultyService";
import { getNotices } from "../../services/noticeService";

const StatCard = ({ icon: Icon, label, value, loading }) => (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-yellow-500">
            <Icon size={19} />
        </div>
        <p className="text-2xl font-bold text-gray-950 dark:text-white">
            {loading ? "—" : value}
        </p>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
            {label}
        </p>
    </div>
);

export const AdminDashboard = () => {
    const { user } = useAuth();

    const [stats, setStats] = useState({
        students: 0,
        faculties: 0,
        programmes: 0,
        classes: 0,
        notices: 0,
    });
    const [loadingStats, setLoadingStats] = useState(true);
    const [pendingCount, setPendingCount] = useState(0);

    const loadStats = async () => {
        setLoadingStats(true);

        const [studentsRes, facultiesRes, programmesRes, classesRes, noticesRes] =
            await Promise.allSettled([
                getAllStudents(),
                getFaculties(),
                getProgrammes(),
                getAllClasses(),
                getNotices(),
            ]);

        setStats({
            students: studentsRes.status === "fulfilled" ? (studentsRes.value?.data?.length || 0) : 0,
            faculties: facultiesRes.status === "fulfilled" ? (facultiesRes.value?.data?.length || 0) : 0,
            programmes: programmesRes.status === "fulfilled" ? (programmesRes.value?.data?.length || 0) : 0,
            classes: classesRes.status === "fulfilled" ? (classesRes.value?.data?.length || 0) : 0,
            notices: noticesRes.status === "fulfilled" ? (noticesRes.value?.data?.length || 0) : 0,
        });

        setLoadingStats(false);
    };

    useEffect(() => {
        loadStats();
    }, []);

    return (
        <DashboardLayout
            activeLabel="Overview"
            pageTitle="ADMINISTRATOR OVERVIEW"
            pageSubtitle="Manage Smart Mzuni from one place."
            hasNotifications={pendingCount > 0}
        >
            <div className="mt-36">

                <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                    Welcome back, <span className="font-semibold text-gray-800 dark:text-gray-200">{user?.registration_number}</span>.
                </p>

                <section className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                    <StatCard icon={Users} label="Students" value={stats.students} loading={loadingStats} />
                    <StatCard icon={Landmark} label="Faculties" value={stats.faculties} loading={loadingStats} />
                    <StatCard icon={BookOpen} label="Programmes" value={stats.programmes} loading={loadingStats} />
                    <StatCard icon={School} label="Classes" value={stats.classes} loading={loadingStats} />
                    <StatCard icon={Megaphone} label="Notices" value={stats.notices} loading={loadingStats} />
                    <StatCard icon={Hourglass} label="Pending Requests" value={pendingCount} loading={false} />
                </section>

                <PendingRequestsQueue
                    onChanged={loadStats}
                    onCountChange={setPendingCount}
                />

            </div>
        </DashboardLayout>
    );
};