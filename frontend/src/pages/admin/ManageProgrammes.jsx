import { useEffect, useMemo, useState } from "react";
import {
    BookOpen,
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
    getAllProgrammes,
    createProgramme,
    updateProgramme,
    deleteProgramme,
} from "../../services/ProgrammeService";
import { getFaculties } from "../../services/facultyService";

const emptyForm = { programmeName: "", facultyId: "" };

export const ManageProgrammes = () => {
    const [programmes, setProgrammes] = useState([]);
    const [faculties, setFaculties] = useState([]);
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

    const facultiesById = useMemo(() => {
        const map = {};
        faculties.forEach((f) => {
            map[f.faculty_id] = f.faculty_name;
        });
        return map;
    }, [faculties]);

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [programmesRes, facultiesRes] = await Promise.all([
                getAllProgrammes(),
                getFaculties(),
            ]);

            if (programmesRes?.success) {
                setProgrammes(programmesRes.data || []);
            } else {
                setError(programmesRes?.message || "Unable to load programmes.");
            }

            setFaculties(facultiesRes?.data || []);
        } catch (err) {
            console.error("Failed to load programmes:", err);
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

        if (!addForm.programmeName.trim() || !addForm.facultyId) {
            setAddError("Programme name and faculty are required.");
            return;
        }

        setSaving(true);
        setAddError("");

        try {
            const result = await createProgramme(
                addForm.programmeName.trim(),
                Number(addForm.facultyId)
            );

            if (result?.success) {
                setAdding(false);
                setAddForm(emptyForm);
                await loadData();
            } else {
                setAddError(result?.message || "Unable to create programme.");
            }
        } catch (err) {
            console.error("Failed to create programme:", err);
            setAddError(
                err?.response?.data?.message || "Unable to connect to the server."
            );
        } finally {
            setSaving(false);
        }
    };

    const startEditing = (programme) => {
        setEditingId(programme.programme_id);
        setEditForm({
            programmeName: programme.programme_name,
            facultyId: String(programme.faculty_id),
        });
        setEditError("");
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditForm(emptyForm);
        setEditError("");
    };

    const handleUpdate = async (programmeId) => {
        if (!editForm.programmeName.trim() || !editForm.facultyId) {
            setEditError("Programme name and faculty are required.");
            return;
        }

        setBusyId(programmeId);
        setEditError("");

        try {
            const result = await updateProgramme(
                programmeId,
                editForm.programmeName.trim(),
                Number(editForm.facultyId)
            );

            if (result?.success) {
                setEditingId(null);
                await loadData();
            } else {
                setEditError(result?.message || "Unable to update programme.");
            }
        } catch (err) {
            console.error("Failed to update programme:", err);
            setEditError(
                err?.response?.data?.message || "Unable to connect to the server."
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (programmeId) => {
        setBusyId(programmeId);
        setDeleteError((prev) => ({ ...prev, [programmeId]: "" }));

        try {
            const result = await deleteProgramme(programmeId);

            if (result?.success) {
                setConfirmDeleteId(null);
                await loadData();
            } else {
                setDeleteError((prev) => ({
                    ...prev,
                    [programmeId]: result?.message || "Unable to delete programme.",
                }));
            }
        } catch (err) {
            console.error("Failed to delete programme:", err);
            setDeleteError((prev) => ({
                ...prev,
                [programmeId]:
                    err?.response?.data?.message ||
                    "Unable to delete — it may still have classes or students attached.",
            }));
        } finally {
            setBusyId(null);
        }
    };

    return (
        <DashboardLayout
            activeLabel="Programmes"
            pageTitle="MANAGE PROGRAMMES"
            pageSubtitle="Add, edit, or remove programmes."
        >
            <div className="mt-36">

                <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <BookOpen size={18} className="text-green-700 dark:text-yellow-500" />
                        <h2 className="text-lg font-bold text-gray-950 dark:text-white">
                            Programmes
                        </h2>
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                            {programmes.length}
                        </span>
                    </div>

                    {!adding && faculties.length > 0 && (
                        <button
                            onClick={startAdding}
                            className="flex items-center gap-2 rounded-xl bg-green-800 px-4 py-2 text-sm font-bold text-gray-200
                            transition hover:bg-green-700"
                        >
                            <Plus size={15} />
                            Add Programme
                        </button>
                    )}
                </div>

                {!loading && faculties.length === 0 && (
                    <div className="mb-6 rounded-2xl border border-yellow-500/30 bg-yellow-50 px-4 py-3 text-sm text-yellow-800 dark:border-yellow-500/20 dark:bg-yellow-900/10 dark:text-yellow-500">
                        You need at least one faculty before you can add a programme.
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
                            Programme Name
                        </label>
                        <input
                            type="text"
                            value={addForm.programmeName}
                            onChange={(e) => setAddForm((prev) => ({ ...prev, programmeName: e.target.value }))}
                            placeholder="e.g. Bachelor of Science in Information Technology"
                            autoFocus
                            className="mb-3 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900
                            outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                            dark:border-white/10 dark:bg-gray-950 dark:text-gray-300"
                        />

                        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-500">
                            Faculty
                        </label>
                        <select
                            value={addForm.facultyId}
                            onChange={(e) => setAddForm((prev) => ({ ...prev, facultyId: e.target.value }))}
                            className="mb-3 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900
                            outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                            dark:border-white/10 dark:bg-gray-950 dark:text-gray-300"
                        >
                            <option value="">Select a faculty</option>
                            {faculties.map((f) => (
                                <option key={f.faculty_id} value={f.faculty_id}>
                                    {f.faculty_name}
                                </option>
                            ))}
                        </select>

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
                            Loading programmes...
                        </p>
                    </div>
                ) : error ? (
                    <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/30">
                        <AlertCircle size={22} className="shrink-0 text-red-500" />
                        <div>
                            <h3 className="font-semibold text-red-800 dark:text-red-300">
                                Unable to load programmes
                            </h3>
                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                {error}
                            </p>
                        </div>
                    </div>
                ) : programmes.length > 0 ? (
                    <div className="space-y-3">
                        {programmes.map((programme) => {
                            const isEditing = editingId === programme.programme_id;
                            const isConfirmingDelete = confirmDeleteId === programme.programme_id;
                            const isBusy = busyId === programme.programme_id;

                            return (
                                <div
                                    key={programme.programme_id}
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
                                                value={editForm.programmeName}
                                                onChange={(e) => setEditForm((prev) => ({ ...prev, programmeName: e.target.value }))}
                                                autoFocus
                                                className="mb-3 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900
                                                outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                                                dark:border-white/10 dark:bg-gray-950 dark:text-gray-300"
                                            />
                                            <select
                                                value={editForm.facultyId}
                                                onChange={(e) => setEditForm((prev) => ({ ...prev, facultyId: e.target.value }))}
                                                className="mb-3 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900
                                                outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                                                dark:border-white/10 dark:bg-gray-950 dark:text-gray-300"
                                            >
                                                <option value="">Select a faculty</option>
                                                {faculties.map((f) => (
                                                    <option key={f.faculty_id} value={f.faculty_id}>
                                                        {f.faculty_name}
                                                    </option>
                                                ))}
                                            </select>
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => handleUpdate(programme.programme_id)}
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
                                                        {programme.programme_name}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        {facultiesById[programme.faculty_id] || "Unknown faculty"}
                                                    </p>
                                                </div>
                                                {!isConfirmingDelete && (
                                                    <div className="flex shrink-0 gap-2">
                                                        <button
                                                            onClick={() => startEditing(programme)}
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition
                                                            hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                                                        >
                                                            <Pencil size={15} />
                                                        </button>
                                                        <button
                                                            onClick={() => setConfirmDeleteId(programme.programme_id)}
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-red-500 transition
                                                            hover:bg-red-50 dark:hover:bg-red-950/30"
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            {deleteError[programme.programme_id] && (
                                                <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-800/20 dark:bg-red-950/40 dark:text-gray-400">
                                                    {deleteError[programme.programme_id]}
                                                </div>
                                            )}

                                            {isConfirmingDelete && (
                                                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-red-50 px-4 py-3 dark:bg-red-950/30">
                                                    <p className="text-sm text-red-700 dark:text-red-400">
                                                        Delete this programme? This can't be undone.
                                                    </p>
                                                    <div className="flex shrink-0 gap-2">
                                                        <button
                                                            onClick={() => handleDelete(programme.programme_id)}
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
                            <BookOpen size={25} className="text-gray-400 dark:text-gray-500" />
                        </div>
                        <h3 className="font-semibold text-gray-800 dark:text-white">
                            No programmes yet
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Add your first programme using the button above.
                        </p>
                    </div>
                )}

            </div>
        </DashboardLayout>
    );
};