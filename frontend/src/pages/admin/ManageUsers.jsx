import { useEffect, useMemo, useState } from "react";
import {
    Search,
    ShieldCheck,
    Crown,
    School,
    User,
    AlertCircle,
    CheckCircle2,
    Loader2,
} from "lucide-react";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { getAllUsers, updateUser } from "../../services/userService";
import { getAllStudents } from "../../services/studentService";
import { getRoles } from "../../services/roleService";
import {
    getLeadershipPositions,
    getStudentLeaders,
    createLeadership,
    deleteLeadership,
} from "../../services/leadershipService";

const ASSIGNMENT_OPTIONS = ["Student", "Class Rep", "SRC Member", "Administrator"];

const ASSIGNMENT_STYLES = {
    Student: { icon: User, classes: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400" },
    "Class Rep": { icon: School, classes: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
    "SRC Member": { icon: Crown, classes: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
    Administrator: { icon: ShieldCheck, classes: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-yellow-500" },
};

export const ManageUsers = () => {
    const [people, setPeople] = useState([]);
    const [roles, setRoles] = useState([]);
    const [positions, setPositions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [pendingSelections, setPendingSelections] = useState({});
    const [savingUserId, setSavingUserId] = useState(null);
    const [rowError, setRowError] = useState({});
    const [rowSuccess, setRowSuccess] = useState({});

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [usersRes, studentsRes, leadersRes, rolesRes, positionsRes] =
                await Promise.all([
                    getAllUsers(),
                    getAllStudents(),
                    getStudentLeaders(),
                    getRoles(),
                    getLeadershipPositions(),
                ]);

            if (!usersRes?.success) {
                setError(usersRes?.message || "Unable to load users.");
                return;
            }

            const students = studentsRes?.data || [];
            const leaders = leadersRes?.data || [];

            const combined = usersRes.data.map((user) => {
                const student = students.find((s) => s.user_id === user.user_id);
                const activeLeadership = leaders.find(
                    (l) => l.user_id === user.user_id && l.is_active === 1
                );

                let currentAssignment = "Student";
                if (user.role_name === "Administrator") {
                    currentAssignment = "Administrator";
                } else if (user.role_name === "SRC Member") {
                    currentAssignment = "SRC Member";
                } else if (activeLeadership?.position_name === "CLASS_REP") {
                    currentAssignment = "Class Rep";
                }

                return {
                    ...user,
                    student_id: student?.student_id || null,
                    programme_name: student?.programme_name || null,
                    class_id: student?.class_id || null,
                    class_name: student?.class_name || null,
                    activeLeadership: activeLeadership || null,
                    currentAssignment,
                };
            });

            setPeople(combined);
            setRoles(rolesRes?.data || []);
            setPositions(positionsRes?.data || []);
        } catch (err) {
            console.error("Failed to load users:", err);
            setError(
                err?.response?.data?.message || "Unable to connect to the server."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredPeople = useMemo(() => {
        if (!search.trim()) return people;
        const q = search.trim().toLowerCase();
        return people.filter((p) => p.registration_number?.toLowerCase().includes(q));
    }, [people, search]);

    const getRoleId = (roleName) => {
        const role = roles.find((r) => r.role_name === roleName);
        return role?.role_id;
    };

    const getPositionId = (positionName) => {
        const position = positions.find((p) => p.position_name === positionName);
        return position?.position_id;
    };

    const isOptionDisabled = (person, option) => {
        if (option === "Class Rep") {
            return !person.student_id || !person.class_id;
        }
        if (option === "SRC Member") {
            return !person.student_id;
        }
        return false;
    };

    const handleApply = async (person) => {
        const target = pendingSelections[person.user_id];
        if (!target || target === person.currentAssignment) return;

        setSavingUserId(person.user_id);
        setRowError((prev) => ({ ...prev, [person.user_id]: "" }));
        setRowSuccess((prev) => ({ ...prev, [person.user_id]: "" }));

        try {
            const studentRoleId = getRoleId("Student");
            const srcRoleId = getRoleId("SRC Member");
            const adminRoleId = getRoleId("Administrator");

            const desiredRoleId =
                target === "Administrator"
                    ? adminRoleId
                    : target === "SRC Member"
                    ? srcRoleId
                    : studentRoleId;

            if (desiredRoleId && desiredRoleId !== person.role_id) {
                const result = await updateUser(
                    person.user_id,
                    person.registration_number,
                    desiredRoleId,
                    person.is_active
                );
                if (!result?.success) {
                    throw new Error(result?.message || "Unable to update role.");
                }
            }

            if (person.activeLeadership) {
                await deleteLeadership(person.activeLeadership.leadership_id);
            }

            if (target === "SRC Member") {
                const positionId = getPositionId("SRC");
                if (positionId && person.student_id) {
                    const result = await createLeadership(person.student_id, positionId, null);
                    if (!result?.success) {
                        throw new Error(result?.message || "Unable to assign SRC position.");
                    }
                }
            } else if (target === "Class Rep") {
                const positionId = getPositionId("CLASS_REP");
                if (positionId && person.student_id && person.class_id) {
                    const result = await createLeadership(person.student_id, positionId, person.class_id);
                    if (!result?.success) {
                        throw new Error(result?.message || "Unable to assign Class Rep.");
                    }
                }
            }

            setRowSuccess((prev) => ({ ...prev, [person.user_id]: `Now ${target}.` }));
            await loadData();
        } catch (err) {
            console.error("Failed to update assignment:", err);
            setRowError((prev) => ({
                ...prev,
                [person.user_id]:
                    err?.response?.data?.message || err.message || "Unable to save this change.",
            }));
        } finally {
            setSavingUserId(null);
        }
    };

    return (
        <DashboardLayout
            activeLabel="Users"
            pageTitle="MANAGE USERS"
            pageSubtitle="Assign roles and leadership positions."
        >
            <div className="mt-36">

                <div className="mb-6 relative">
                    <Search
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
                    />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by registration number..."
                        className="w-full max-w-sm rounded-xl border border-gray-300 bg-white py-2.5 pl-11 pr-4 text-sm text-gray-900
                        outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                        dark:border-white/10 dark:bg-gray-900 dark:text-gray-300 dark:focus:border-gray-600 dark:focus:ring-gray-500"
                    />
                </div>

                {loading ? (
                    <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-green-600 dark:border-gray-700 dark:border-t-green-500" />
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Loading users...
                        </p>
                    </div>
                ) : error ? (
                    <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/30">
                        <AlertCircle size={22} className="shrink-0 text-red-500" />
                        <div>
                            <h3 className="font-semibold text-red-800 dark:text-red-300">
                                Unable to load users
                            </h3>
                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                {error}
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredPeople.map((person) => {
                            const CurrentIcon = ASSIGNMENT_STYLES[person.currentAssignment].icon;
                            const currentClasses = ASSIGNMENT_STYLES[person.currentAssignment].classes;
                            const selected = pendingSelections[person.user_id] ?? person.currentAssignment;
                            const isSaving = savingUserId === person.user_id;
                            const isDirty = selected !== person.currentAssignment;

                            return (
                                <div
                                    key={person.user_id}
                                    className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900"
                                >
                                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <p className="text-sm font-bold text-gray-950 dark:text-white">
                                                {person.registration_number}
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                {person.programme_name || "No academic profile yet"}
                                                {person.class_name ? ` · ${person.class_name}` : ""}
                                            </p>
                                        </div>
                                        <span className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${currentClasses}`}>
                                            <CurrentIcon size={13} />
                                            {person.currentAssignment}
                                        </span>
                                    </div>

                                    {rowError[person.user_id] && (
                                        <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-800/20 dark:bg-red-950/40 dark:text-gray-400">
                                            {rowError[person.user_id]}
                                        </div>
                                    )}

                                    {rowSuccess[person.user_id] && (
                                        <div className="mb-3 flex items-center gap-1.5 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-700 dark:border-green-800/20 dark:bg-green-950/40 dark:text-gray-400">
                                            <CheckCircle2 size={13} />
                                            {rowSuccess[person.user_id]}
                                        </div>
                                    )}

                                    <div className="flex flex-wrap items-center gap-2">
                                        {ASSIGNMENT_OPTIONS.map((option) => {
                                            const disabled = isOptionDisabled(person, option);

                                            return (
                                                <button
                                                    key={option}
                                                    type="button"
                                                    disabled={disabled}
                                                    onClick={() =>
                                                        setPendingSelections((prev) => ({
                                                            ...prev,
                                                            [person.user_id]: option,
                                                        }))
                                                    }
                                                    title={
                                                        disabled
                                                            ? option === "Class Rep"
                                                                ? "No class assigned yet"
                                                                : "Academic profile not completed"
                                                            : undefined
                                                    }
                                                    className={`rounded-xl border px-3 py-2 text-xs font-medium transition
                                                    ${
                                                      selected === option
                                                        ? "border-green-600 bg-green-50 text-green-700 dark:border-yellow-500 dark:bg-green-900/20 dark:text-yellow-500"
                                                        : "border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-white/10 dark:text-gray-400 dark:hover:bg-gray-800"
                                                    }
                                                    ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
                                                >
                                                    {option}
                                                </button>
                                            );
                                        })}

                                        {isDirty && (
                                            <button
                                                onClick={() => handleApply(person)}
                                                disabled={isSaving}
                                                className="ml-auto flex items-center gap-2 rounded-xl bg-green-800 px-4 py-2 text-xs font-bold text-gray-200
                                                transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {isSaving ? (
                                                    <Loader2 size={14} className="animate-spin" />
                                                ) : (
                                                    <CheckCircle2 size={14} />
                                                )}
                                                {isSaving ? "Saving..." : `Apply: ${selected}`}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

            </div>
        </DashboardLayout>
    );
};