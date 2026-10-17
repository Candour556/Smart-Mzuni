import { useEffect, useMemo, useState } from "react";
import {
    Users,
    Search,
    Pencil,
    Trash2,
    X,
    Check,
    AlertCircle,
    Loader2,
    BadgeCheck,
} from "lucide-react";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import {
    getAllStudents,
    updateStudentRecord,
    deleteStudentRecord,
} from "../../services/studentService";
import { getAllProgrammes } from "../../services/ProgrammeService";

const YEAR_OPTIONS = [1, 2, 3, 4, 5, 6];

export const ManageStudents = () => {
    const [students, setStudents] = useState([]);
    const [programmes, setProgrammes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ programmeId: "", yearOfStudy: "" });
    const [editError, setEditError] = useState("");

    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const [deleteError, setDeleteError] = useState({});
    const [busyId, setBusyId] = useState(null);

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [studentsRes, programmesRes] = await Promise.all([
                getAllStudents(),
                getAllProgrammes(),
            ]);

            if (studentsRes?.success) {
                setStudents(studentsRes.data || []);
            } else {
                setError(studentsRes?.message || "Unable to load students.");
            }

            setProgrammes(programmesRes?.data || []);
        } catch (err) {
            console.error("Failed to load students:", err);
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

    const filteredStudents = useMemo(() => {
        if (!search.trim()) return students;
        const q = search.trim().toLowerCase();
        return students.filter((s) => s.registration_number?.toLowerCase().includes(q));
    }, [students, search]);

    const startEditing = (student) => {
        setEditingId(student.student_id);
        setEditForm({
            programmeId: String(student.programme_id),
            yearOfStudy: String(student.year_of_study),
        });
        setEditError("");
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditForm({ programmeId: "", yearOfStudy: "" });
        setEditError("");
    };

    const handleUpdate = async (studentId) => {
        if (!editForm.programmeId || !editForm.yearOfStudy) {
            setEditError("Programme and year of study are both required.");
            return;
        }

        setBusyId(studentId);
        setEditError("");

        try {
            const result = await updateStudentRecord(
                studentId,
                Number(editForm.programmeId),
                Number(editForm.yearOfStudy)
            );

            if (result?.success) {
                setEditingId(null);
                await loadData();
            } else {
                setEditError(result?.message || "Unable to update this student.");
            }
        } catch (err) {
            console.error("Failed to update student:", err);
            setEditError(
                err?.response?.data?.message || "Unable to connect to the server."
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (studentId) => {
        setBusyId(studentId);
        setDeleteError((prev) => ({ ...prev, [studentId]: "" }));

        try {
            const result = await deleteStudentRecord(studentId);

            if (result?.success) {
                setConfirmDeleteId(null);
                await loadData();
            } else {
                setDeleteError((prev) => ({
                    ...prev,
                    [studentId]: result?.message || "Unable to delete this academic record.",
                }));
            }
        } catch (err) {
            console.error("Failed to delete student record:", err);
            setDeleteError((prev) => ({
                ...prev,
                [studentId]:
                    err?.response?.data?.message || "Unable to connect to the server.",
            }));
        } finally {
            setBusyId(null);
        }
    };

    return (
        <DashboardLayout
            activeLabel="Students"
            pageTitle="MANAGE STUDENTS"
            pageSubtitle="View, reassign, or remove academic records."
        >
            <div className="mt-36">

                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <Users size={18} className="text-green-700 dark:text-yellow-500" />
                        <h2 className="text-lg font-bold text-gray-950 dark:text-white">
                            Students
                        </h2>
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                            {students.length}
                        </span>
                    </div>

                    <div className="relative">
                        <Search
                            size={17}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by registration number..."
                            className="w-full max-w-xs rounded-xl border border-gray-300 bg-white py-2.5 pl-11 pr-4 text-sm text-gray-900
                            outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                            dark:border-white/10 dark:bg-gray-900 dark:text-gray-300 dark:focus:border-gray-600 dark:focus:ring-gray-500"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-green-600 dark:border-gray-700 dark:border-t-green-500" />
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Loading students...
                        </p>
                    </div>
                ) : error ? (
                    <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/30">
                        <AlertCircle size={22} className="shrink-0 text-red-500" />
                        <div>
                            <h3 className="font-semibold text-red-800 dark:text-red-300">
                                Unable to load students
                            </h3>
                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                {error}
                            </p>
                        </div>
                    </div>
                ) : filteredStudents.length > 0 ? (
                    <div className="space-y-3">
                        {filteredStudents.map((student) => {
                            const isEditing = editingId === student.student_id;
                            const isConfirmingDelete = confirmDeleteId === student.student_id;
                            const isBusy = busyId === student.student_id;

                            return (
                                <div
                                    key={student.student_id}
                                    className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900"
                                >
                                    {isEditing ? (
                                        <div>
                                            {editError && (
                                                <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-800/20 dark:bg-red-950/40 dark:text-gray-400">
                                                    {editError}
                                                </div>
                                            )}
                                            <p className="mb-3 text-sm font-semibold text-gray-950 dark:text-white">
                                                {student.registration_number}
                                            </p>
                                            <div className="mb-3 grid grid-cols-2 gap-3">
                                                <select
                                                    value={editForm.programmeId}
                                                    onChange={(e) => setEditForm((prev) => ({ ...prev, programmeId: e.target.value }))}
                                                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900
                                                    outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                                                    dark:border-white/10 dark:bg-gray-950 dark:text-gray-300"
                                                >
                                                    <option value="">Select programme</option>
                                                    {programmes.map((p) => (
                                                        <option key={p.programme_id} value={p.programme_id}>
                                                            {p.programme_name}
                                                        </option>
                                                    ))}
                                                </select>
                                                <select
                                                    value={editForm.yearOfStudy}
                                                    onChange={(e) => setEditForm((prev) => ({ ...prev, yearOfStudy: e.target.value }))}
                                                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900
                                                    outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                                                    dark:border-white/10 dark:bg-gray-950 dark:text-gray-300"
                                                >
                                                    <option value="">Select year</option>
                                                    {YEAR_OPTIONS.map((year) => (
                                                        <option key={year} value={year}>
                                                            Year {year}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <p className="mb-3 text-xs text-gray-500 dark:text-gray-500">
                                                Their class will be re-matched automatically based on the new programme and year.
                                            </p>
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => handleUpdate(student.student_id)}
                                                    disabled={isBusy}
                                                    className="flex items-center gap-2 rounded-xl bg-green-800 px-4 py-2 text-sm font-bold text-gray-200
                                                    transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    {isBusy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                                                    Save
                                                </button>
                                                <button
                                                    onClick={cancelEditing}
                                                    disabled={isBusy}
                                                    className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700
                                                    transition hover:bg-gray-50 dark:border-white/10 dark:text-gray-400 dark:hover:bg-gray-800"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div>
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <p className="text-sm font-semibold text-gray-950 dark:text-white">
                                                            {student.registration_number}
                                                        </p>
                                                        {student.is_active === 1 && (
                                                            <span className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                                                <BadgeCheck size={11} />
                                                                Active
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                                        {student.programme_name} · Year {student.year_of_study} · {student.faculty_name}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-500">
                                                        {student.class_name || "No class assigned"}
                                                    </p>
                                                </div>
                                                {!isConfirmingDelete && (
                                                    <div className="flex shrink-0 gap-2">
                                                        <button
                                                            onClick={() => startEditing(student)}
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition
                                                            hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                                                        >
                                                            <Pencil size={15} />
                                                        </button>
                                                        <button
                                                            onClick={() => setConfirmDeleteId(student.student_id)}
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-red-500 transition
                                                            hover:bg-red-50 dark:hover:bg-red-950/30"
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            {deleteError[student.student_id] && (
                                                <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-800/20 dark:bg-red-950/40 dark:text-gray-400">
                                                    {deleteError[student.student_id]}
                                                </div>
                                            )}

                                            {isConfirmingDelete && (
                                                <div className="mt-3 rounded-xl bg-red-50 px-4 py-3 dark:bg-red-950/30">
                                                    <p className="mb-2 text-sm text-red-700 dark:text-red-400">
                                                        Delete this academic record? Their login account stays
                                                        active — they'll just need to complete their profile
                                                        again.
                                                    </p>
                                                    <div className="flex shrink-0 gap-2">
                                                        <button
                                                            onClick={() => handleDelete(student.student_id)}
                                                            disabled={isBusy}
                                                            className="flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white
                                                            transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                                                        >
                                                            {isBusy ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                                                            Delete
                                                        </button>
                                                        <button
                                                            onClick={() => setConfirmDeleteId(null)}
                                                            disabled={isBusy}
                                                            className="flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold
                                                            text-gray-700 transition hover:bg-gray-50 dark:border-white/10 dark:text-gray-400 dark:hover:bg-gray-800"
                                                        >
                                                            <X size={12} />
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center transition-colors dark:border-gray-700 dark:bg-gray-900">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                            <Users size={25} className="text-gray-400 dark:text-gray-500" />
                        </div>
                        <h3 className="font-semibold text-gray-800 dark:text-white">
                            No students found
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            {search ? "Try a different search." : "No students have completed their academic profile yet."}
                        </p>
                    </div>
                )}

            </div>
        </DashboardLayout>
    );
};