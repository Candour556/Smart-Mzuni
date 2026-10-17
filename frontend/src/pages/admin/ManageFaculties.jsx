import { useEffect, useState } from "react";
import {
    Landmark,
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
    getFaculties,
    createFaculty,
    updateFaculty,
    deleteFaculty,
} from "../../services/facultyService";

export const ManageFaculties = () => {
    const [faculties, setFaculties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [adding, setAdding] = useState(false);
    const [newName, setNewName] = useState("");
    const [addError, setAddError] = useState("");
    const [saving, setSaving] = useState(false);

    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState("");
    const [editError, setEditError] = useState("");

    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const [deleteError, setDeleteError] = useState({});
    const [busyId, setBusyId] = useState(null);

    const loadFaculties = async () => {
        try {
            setLoading(true);
            setError("");

            const result = await getFaculties();

            if (result?.success) {
                setFaculties(result.data || []);
            } else {
                setError(result?.message || "Unable to load faculties.");
            }
        } catch (err) {
            console.error("Failed to load faculties:", err);
            setError(
                err?.response?.data?.message || "Unable to connect to the server."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadFaculties();
    }, []);

    const startAdding = () => {
        setAdding(true);
        setNewName("");
        setAddError("");
    };

    const cancelAdding = () => {
        setAdding(false);
        setNewName("");
        setAddError("");
    };

    const handleCreate = async (e) => {
        e.preventDefault();

        if (!newName.trim()) {
            setAddError("Faculty name is required.");
            return;
        }

        setSaving(true);
        setAddError("");

        try {
            const result = await createFaculty(newName.trim());

            if (result?.success) {
                setAdding(false);
                setNewName("");
                await loadFaculties();
            } else {
                setAddError(result?.message || "Unable to create faculty.");
            }
        } catch (err) {
            console.error("Failed to create faculty:", err);
            setAddError(
                err?.response?.data?.message || "Unable to connect to the server."
            );
        } finally {
            setSaving(false);
        }
    };

    const startEditing = (faculty) => {
        setEditingId(faculty.faculty_id);
        setEditName(faculty.faculty_name);
        setEditError("");
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditName("");
        setEditError("");
    };

    const handleUpdate = async (facultyId) => {
        if (!editName.trim()) {
            setEditError("Faculty name is required.");
            return;
        }

        setBusyId(facultyId);
        setEditError("");

        try {
            const result = await updateFaculty(facultyId, editName.trim());

            if (result?.success) {
                setEditingId(null);
                await loadFaculties();
            } else {
                setEditError(result?.message || "Unable to update faculty.");
            }
        } catch (err) {
            console.error("Failed to update faculty:", err);
            setEditError(
                err?.response?.data?.message || "Unable to connect to the server."
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (facultyId) => {
        setBusyId(facultyId);
        setDeleteError((prev) => ({ ...prev, [facultyId]: "" }));

        try {
            const result = await deleteFaculty(facultyId);

            if (result?.success) {
                setConfirmDeleteId(null);
                await loadFaculties();
            } else {
                setDeleteError((prev) => ({
                    ...prev,
                    [facultyId]: result?.message || "Unable to delete faculty.",
                }));
            }
        } catch (err) {
            console.error("Failed to delete faculty:", err);
            setDeleteError((prev) => ({
                ...prev,
                [facultyId]:
                    err?.response?.data?.message ||
                    "Unable to connect to the server.",
            }));
        } finally {
            setBusyId(null);
        }
    };

    return (
        <DashboardLayout
            activeLabel="Faculties"
            pageTitle="MANAGE FACULTIES"
            pageSubtitle="Add, rename, or remove faculties."
        >
            <div className="mt-36">

                <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Landmark size={18} className="text-green-700 dark:text-yellow-500" />
                        <h2 className="text-lg font-bold text-gray-950 dark:text-white">
                            Faculties
                        </h2>
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                            {faculties.length}
                        </span>
                    </div>

                    {!adding && (
                        <button
                            onClick={startAdding}
                            className="flex items-center gap-2 rounded-xl bg-green-800 px-4 py-2 text-sm font-bold text-gray-200
                            transition hover:bg-green-700"
                        >
                            <Plus size={15} />
                            Add Faculty
                        </button>
                    )}
                </div>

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
                            Faculty Name
                        </label>
                        <input
                            type="text"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="e.g. Faculty of Information Science and Communications"
                            autoFocus
                            className="mb-3 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900
                            outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                            dark:border-white/10 dark:bg-gray-950 dark:text-gray-300"
                        />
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
                            Loading faculties...
                        </p>
                    </div>
                ) : error ? (
                    <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/30">
                        <AlertCircle size={22} className="shrink-0 text-red-500" />
                        <div>
                            <h3 className="font-semibold text-red-800 dark:text-red-300">
                                Unable to load faculties
                            </h3>
                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                {error}
                            </p>
                        </div>
                    </div>
                ) : faculties.length > 0 ? (
                    <div className="space-y-3">
                        {faculties.map((faculty) => {
                            const isEditing = editingId === faculty.faculty_id;
                            const isConfirmingDelete = confirmDeleteId === faculty.faculty_id;
                            const isBusy = busyId === faculty.faculty_id;

                            return (
                                <div
                                    key={faculty.faculty_id}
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
                                                value={editName}
                                                onChange={(e) => setEditName(e.target.value)}
                                                autoFocus
                                                className="mb-3 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900
                                                outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                                                dark:border-white/10 dark:bg-gray-950 dark:text-gray-300"
                                            />
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => handleUpdate(faculty.faculty_id)}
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
                                                <p className="text-sm font-semibold text-gray-950 dark:text-white">
                                                    {faculty.faculty_name}
                                                </p>
                                                {!isConfirmingDelete && (
                                                    <div className="flex shrink-0 gap-2">
                                                        <button
                                                            onClick={() => startEditing(faculty)}
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition
                                                            hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                                                        >
                                                            <Pencil size={15} />
                                                        </button>
                                                        <button
                                                            onClick={() => setConfirmDeleteId(faculty.faculty_id)}
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-red-500 transition
                                                            hover:bg-red-50 dark:hover:bg-red-950/30"
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            {deleteError[faculty.faculty_id] && (
                                                <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-800/20 dark:bg-red-950/40 dark:text-gray-400">
                                                    {deleteError[faculty.faculty_id]}
                                                </div>
                                            )}

                                            {isConfirmingDelete && (
                                                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-red-50 px-4 py-3 dark:bg-red-950/30">
                                                    <p className="text-sm text-red-700 dark:text-red-400">
                                                        Delete this faculty? This can't be undone.
                                                    </p>
                                                    <div className="flex shrink-0 gap-2">
                                                        <button
                                                            onClick={() => handleDelete(faculty.faculty_id)}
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
                            <Landmark size={25} className="text-gray-400 dark:text-gray-500" />
                        </div>
                        <h3 className="font-semibold text-gray-800 dark:text-white">
                            No faculties yet
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Add your first faculty using the button above.
                        </p>
                    </div>
                )}

            </div>
        </DashboardLayout>
    );
};