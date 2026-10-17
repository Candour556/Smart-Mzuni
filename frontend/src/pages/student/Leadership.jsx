import { useEffect, useMemo, useState } from "react";
import {
    Users,
    Crown,
    AlertCircle,
    User,
    Star,
} from "lucide-react";
import { getStudentLeaders } from "../../services/LeadershipService";
import { useAuth } from "../../context/AuthContext";
import { DashboardLayout } from "../../layouts/DashboardLayout";

const POSITION_LABELS = {
    SRC: "SRC Members",
    CLASS_REP: "Class Representatives",
};

export const Leadership = () => {
    const { user } = useAuth();

    const [leaders, setLeaders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadLeaders = async () => {
            try {
                setLoading(true);
                setError("");

                const result = await getStudentLeaders();

                if (result?.success) {
                    setLeaders(result.data || []);
                } else {
                    setError(result?.message || "Unable to load leadership.");
                }
            } catch (err) {
                console.error("Failed to load leadership:", err);
                setError(
                    err?.response?.data?.message ||
                        "Unable to connect to the server."
                );
            } finally {
                setLoading(false);
            }
        };

        loadLeaders();
    }, []);

    const activeLeaders = leaders.filter((leader) => leader.is_active === 1);

    const myLeadership = activeLeaders.filter(
        (leader) => leader.registration_number === user?.registration_number
    );

    const groupedByPosition = useMemo(() => {
        const groups = {};

        activeLeaders.forEach((leader) => {
            const key = leader.position_name;
            if (!groups[key]) {
                groups[key] = [];
            }
            groups[key].push(leader);
        });

        return groups;
    }, [activeLeaders]);

    return (
        <DashboardLayout
            activeLabel="Leadership"
            pageTitle="LEADERSHIP"
            pageSubtitle="Student leaders across Mzuzu University."
        >
            <div className="mt-36">

                {loading ? (
                    <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-green-600 dark:border-gray-700 dark:border-t-green-500" />
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Loading leadership...
                        </p>
                    </div>
                ) : error ? (
                    <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/30">
                        <AlertCircle size={22} className="shrink-0 text-red-500" />
                        <div>
                            <h3 className="font-semibold text-red-800 dark:text-red-300">
                                Unable to load leadership
                            </h3>
                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                {error}
                            </p>
                        </div>
                    </div>
                ) : (
                    <>
                        {myLeadership.length > 0 && (
                            <section className="mb-6 overflow-hidden rounded-2xl border border-yellow-500/30 bg-yellow-50 shadow-sm transition-colors dark:border-yellow-500/20 dark:bg-yellow-900/10">
                                <div className="flex items-start gap-3 p-5">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-yellow-500/20 text-yellow-600 dark:text-yellow-500">
                                        <Star size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-950 dark:text-white">
                                            You hold a leadership position
                                        </h3>
                                        {myLeadership.map((leader) => (
                                            <p
                                                key={leader.leadership_id}
                                                className="mt-1 text-sm text-gray-700 dark:text-gray-300"
                                            >
                                                {POSITION_LABELS[leader.position_name] || leader.position_name}
                                                {leader.class_name ? ` · ${leader.class_name}` : ""}
                                            </p>
                                        ))}
                                    </div>
                                </div>
                            </section>
                        )}

                        {Object.keys(groupedByPosition).length > 0 ? (
                            Object.entries(groupedByPosition).map(([positionName, positionLeaders]) => (
                                <section
                                    key={positionName}
                                    className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900"
                                >
                                    <div className="mb-4 flex items-center gap-2">
                                        <Crown size={18} className="text-green-700 dark:text-yellow-500" />
                                        <h3 className="text-lg font-bold text-gray-950 dark:text-white">
                                            {POSITION_LABELS[positionName] || positionName}
                                        </h3>
                                        <span className="ml-auto text-sm text-gray-500 dark:text-gray-400">
                                            {positionLeaders.length}
                                        </span>
                                    </div>

                                    <div className="divide-y divide-gray-100 dark:divide-gray-800">
                                        {positionLeaders.map((leader) => {
                                            const isMe =
                                                leader.registration_number === user?.registration_number;

                                            return (
                                                <div
                                                    key={leader.leadership_id}
                                                    className={`flex items-center gap-3 py-3 ${isMe ? "rounded-xl bg-green-50 px-3 dark:bg-green-900/10" : ""}`}
                                                >
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-yellow-500">
                                                        <User size={16} />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-sm font-semibold text-gray-950 dark:text-white">
                                                            {leader.registration_number}
                                                            {isMe && (
                                                                <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/40 dark:text-yellow-500">
                                                                    You
                                                                </span>
                                                            )}
                                                        </p>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                                            {leader.programme_name}
                                                            {leader.class_name ? ` · ${leader.class_name}` : ""}
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>
                            ))
                        ) : (
                            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center transition-colors dark:border-gray-700 dark:bg-gray-900">
                                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                                    <Users size={25} className="text-gray-400 dark:text-gray-500" />
                                </div>
                                <h3 className="font-semibold text-gray-800 dark:text-white">
                                    No leadership assigned yet
                                </h3>
                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                    Student leaders will appear here once assigned.
                                </p>
                            </div>
                        )}
                    </>
                )}

            </div>
        </DashboardLayout>
    );
};