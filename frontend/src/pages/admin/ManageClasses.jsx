import { useEffect, useState } from "react";
import {
    School,
    Plus,
    Pencil,
    Trash2,
    X,
    Check,
    AlertCircle,
    Loader2,
} from "lucide-react";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import {
    getAllClasses,
    createClass,
    updateClass,
    deleteClass,
} from "../../services/ClassService";
import { getAllProgrammes } from "../../services/ProgrammeService";

const YEAR_OPTIONS = [1, 2, 3, 4, 5, 6];
const emptyForm = { className: "", programmeId: "", yearOfStudy: "" };

export const ManageClasses = () => {
    const [classes, setClasses] = useState([]);
    const [programmes, setProgrammes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [adding, setAdding] = useState(false);
    const [addForm, setAddForm] = useState(emptyForm);
    const [addError, setAddError] = useState("");
    const [saving, setSaving] = useState(false);

    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState(emptyForm);
    const [editError, setEditError] = useState("");

    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const [deleteError, setDeleteError] = useState({});
    const [busyId, setBusyId] = useState(null);

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [classesRes, programmesRes] = await Promise.all([
                getAllClasses(),
                getAllProgrammes(),
            ]);

            if (classesRes?.success) {
                setClasses(classesRes.data || []);
            } else {
                setError(classesRes?.message || "Unable to load classes.");
            }

            setProgrammes(programmesRes?.data || []);
        } catch (err) {
            console.error("Failed to load classes:", err);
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

    const startAdding = () => {
        setAdding(true);
        setAddForm(emptyForm);
        setAddError("");
    };

    const cancelAdding = () => {
        setAdding(false);
        setAddForm(emptyForm);
        setAddError("");
    };

    const handleCreate = async (e) => {
        e.preventDefault();

        if (!addForm.className.trim() || !addForm.programmeId || !addForm.yearOfStudy) {
            setAddError("Class name, programme, and year of study are all required.");
            return;
        }

        setSaving(true);
        setAddError("");

        try {
            const result = await createClass(
                addForm.className.trim(),
                Number(addForm.programmeId),
                Number(addForm.yearOfStudy)
            );

            if (result?.success) {
                setAdding(false);
                setAddForm(emptyForm);
                await loadData();
            } else {
                setAddError(result?.message || "Unable to create class.");
            }
        } catch (err) {
            console.error("Failed to create class:", err);
            setAddError(
                err?.response?.data?.message || "Unable to connect to the server."
            );
        } finally {
            setSaving(false);
        }
    };

    const startEditing = (cls) => {
        setEditingId(cls.class_id);
        setEditForm({
            className: cls.class_name,
            programmeId: String(cls.programme_id),
            yearOfStudy: String(cls.year_of_study),
        });
        setEditError("");
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditForm(emptyForm);
        setEditError("");
    };

    const handleUpdate = async (classId) => {
        if (!editForm.className.trim() || !editForm.programmeId || !editForm.yearOfStudy) {
            setEditError("Class name, programme, and year of study are all required.");
            return;
        }

        setBusyId(classId);
        setEditError("");

        try {
            const result = await updateClass(
                classId,
                editForm.className.trim(),
                Number(editForm.programmeId),
                Number(editForm.yearOfStudy)
            );

            if (result?.success) {
                setEditingId(null);
                await loadData();
            } else {
                setEditError(result?.message || "Unable to update class.");
            }
        } catch (err) {
            console.error("Failed to update class:", err);
            setEditError(
                err?.response?.data?.message || "Unable to connect to the server."
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (classId) => {
        setBusyId(classId);
        setDeleteError((prev) => ({ ...prev, [classId]: "" }));

        try {
            const result = await deleteClass(classId);

            if (result?.success) {
                setConfirmDeleteId(null);
                await loadData();
            } else {
                setDeleteError((prev) => ({
                    ...prev,
                    [classId]: result?.message || "Unable to delete class.",
                }));
            }
        } catch (err) {
            console.error("Failed to delete class:", err);
            setDeleteError((prev) => ({
                ...prev,
                [classId]:
                    err?.response?.data?.message || "Unable to connect to the server.",
            }));
        } finally {
            setBusyId(null);
        }
    };

    return (
        <DashboardLayout
            activeLabel="Classes"
            pageTitle="MANAGE CLASSES"
            pageSubtitle="Add, edit, or remove classes."
        >
            <div className="mt-36">

                <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <School size={18} className="text-green-700 dark:text-yellow-500" />
                        <h2 className="text-lg font-bold text-gray-950 dark:text-white">
                            Classes
                        </h2>
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                            {classes.length}
                        </span>
                    </div>

                    {!adding && programmes.length > 0 && (
                        <button
                            onClick={startAdding}
                            className="flex items-center gap-2 rounded-xl bg-green-800 px-4 py-2 text-sm font-bold text-gray-200
                            transition hover:bg-green-700"
                        >
                            <Plus size={15} />
                            Add Class
                        </button>
                    )}
                </div>

                {!loading && programmes.length === 0 && (
                    <div className="mb-6 rounded-2xl border border-yellow-500/30 bg-yellow-50 px-4 py-3 text-sm text-yellow-800 dark:border-yellow-500/20 dark:bg-yellow-900/10 dark:text-yellow-500">
                        You need at least one programme before you can add a class.
                    </div>
                )}

                {adding && (
                    <form
                        onSubmit={handleCreate}
                        className="mb-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900"
                    >
                        {addError && (
                            <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-800/20 dark:bg-red-950/40 dark:text-gray-400">
                                {addError}
                            </div>
                        )}

                        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-500">
                            Class Name
                        </label>
                        <input
                            type="text"
                            value={addForm.className}
                            onChange={(e) => setAddForm((prev) => ({ ...prev, className: e.target.value }))}
                            placeholder="e.g. BICT Year 3"
                            autoFocus
                            className="mb-3 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900
                            outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                            dark:border-white/10 dark:bg-gray-950 dark:text-gray-300"
                        />

                        <div className="mb-3 grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-500">
                                    Programme
                                </label>
                                <select
                                    value={addForm.programmeId}
                                    onChange={(e) => setAddForm((prev) => ({ ...prev, programmeId: e.target.value }))}
                                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900
                                    outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                                    dark:border-white/10 dark:bg-gray-950 dark:text-gray-300"
                                >
                                    <option value="">Select</option>
                                    {programmes.map((p) => (
                                        <option key={p.programme_id} value={p.programme_id}>
                                            {p.programme_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-500">
                                    Year of Study
                                </label>
                                <select
                                    value={addForm.yearOfStudy}
                                    onChange={(e) => setAddForm((prev) => ({ ...prev, yearOfStudy: e.target.value }))}
                                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900
                                    outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                                    dark:border-white/10 dark:bg-gray-950 dark:text-gray-300"
                                >
                                    <option value="">Select</option>
                                    {YEAR_OPTIONS.map((year) => (
                                        <option key={year} value={year}>
                                            Year {year}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center gap-2 rounded-xl bg-green-800 px-4 py-2 text-sm font-bold text-gray-200
                                transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                                {saving ? "Saving..." : "Save"}
                            </button>
                            <button
                                type="button"
                                onClick={cancelAdding}
                                disabled={saving}
                                className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700
                                transition hover:bg-gray-50 dark:border-white/10 dark:text-gray-400 dark:hover:bg-gray-800"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}

                {loading ? (
                    <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-green-600 dark:border-gray-700 dark:border-t-green-500" />
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Loading classes...
                        </p>
                    </div>
                ) : error ? (
                    <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/30">
                        <AlertCircle size={22} className="shrink-0 text-red-500" />
                        <div>
                            <h3 className="font-semibold text-red-800 dark:text-red-300">
                                Unable to load classes
                            </h3>
                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                {error}
                            </p>
                        </div>
                    </div>
                ) : classes.length > 0 ? (
                    <div className="space-y-3">
                        {classes.map((cls) => {
                            const isEditing = editingId === cls.class_id;
                            const isConfirmingDelete = confirmDeleteId === cls.class_id;
                            const isBusy = busyId === cls.class_id;

                            return (
                                <div
                                    key={cls.class_id}
                                    className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900"
                                >
                                    {isEditing ? (
                                        <div>
                                            {editError && (
                                                <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-800/20 dark:bg-red-950/40 dark:text-gray-400">
                                                    {editError}
                                                </div>
                                            )}
                                            <input
                                                type="text"
                                                value={editForm.className}
                                                onChange={(e) => setEditForm((prev) => ({ ...prev, className: e.target.value }))}
                                                autoFocus
                                                className="mb-3 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900
                                                outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                                                dark:border-white/10 dark:bg-gray-950 dark:text-gray-300"
                                            />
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
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => handleUpdate(cls.class_id)}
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
                                            <div className="flex items-center justify-between gap-3">
                                                <div>
                                                    <p className="text-sm font-semibold text-gray-950 dark:text-white">
                                                        {cls.class_name}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        {cls.programme_name} · Year {cls.year_of_study} · {cls.faculty_name}
                                                    </p>
                                                </div>
                                                {!isConfirmingDelete && (
                                                    <div className="flex shrink-0 gap-2">
                                                        <button
                                                            onClick={() => startEditing(cls)}
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition
                                                            hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                                                        >
                                                            <Pencil size={15} />
                                                        </button>
                                                        <button
                                                            onClick={() => setConfirmDeleteId(cls.class_id)}
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-red-500 transition
                                                            hover:bg-red-50 dark:hover:bg-red-950/30"
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            {deleteError[cls.class_id] && (
                                                <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-800/20 dark:bg-red-950/40 dark:text-gray-400">
                                                    {deleteError[cls.class_id]}
                                                </div>
                                            )}

                                            {isConfirmingDelete && (
                                                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-red-50 px-4 py-3 dark:bg-red-950/30">
                                                    <p className="text-sm text-red-700 dark:text-red-400">
                                                        Delete this class? This can't be undone.
                                                    </p>
                                                    <div className="flex shrink-0 gap-2">
                                                        <button
                                                            onClick={() => handleDelete(cls.class_id)}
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
                            <School size={25} className="text-gray-400 dark:text-gray-500" />
                        </div>
                        <h3 className="font-semibold text-gray-800 dark:text-white">
                            No classes yet
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Add your first class using the button above.
                        </p>
                    </div>
                )}

            </div>
        </DashboardLayout>
    );
};