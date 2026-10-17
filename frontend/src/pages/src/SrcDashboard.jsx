import { useEffect, useState } from "react";
import { Megaphone, Hourglass, Send, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { PendingRequestsQueue } from "../../components/admin/PendingNoticesQueue";
import { getNotices, createNotice } from "../../services/noticeService";
import { getFaculties } from "../../services/facultyService";
import { getProgrammes } from "../../services/studentService";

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

// SRC Members can post directly for ALL / FACULTY / PROGRAMME.
// CLASS notices are reserved for the class's own Class Rep (see
// noticeController.addNotice), so that option never appears here.
const TARGET_OPTIONS = ["ALL", "FACULTY", "PROGRAMME"];
const TARGET_LABELS = {
    ALL: "University-wide",
    FACULTY: "Faculty",
    PROGRAMME: "Programme",
};

export const SRCDashboard = () => {
    const { user } = useAuth();

    const [noticeCount, setNoticeCount] = useState(0);
    const [loadingNotices, setLoadingNotices] = useState(true);
    const [pendingCount, setPendingCount] = useState(0);

    const [faculties, setFaculties] = useState([]);
    const [programmes, setProgrammes] = useState([]);

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [targetType, setTargetType] = useState("ALL");
    const [facultyId, setFacultyId] = useState("");
    const [programmeId, setProgrammeId] = useState("");
    const [posting, setPosting] = useState(false);
    const [postError, setPostError] = useState("");
    const [postSuccess, setPostSuccess] = useState("");

    const loadNoticeCount = async () => {
        setLoadingNotices(true);
        try {
            const result = await getNotices();
            setNoticeCount(result?.data?.length || 0);
        } catch (err) {
            console.error("Failed to load notice count:", err);
        } finally {
            setLoadingNotices(false);
        }
    };

    useEffect(() => {
        loadNoticeCount();

        const loadOptions = async () => {
            try {
                const [facultiesRes, programmesRes] = await Promise.all([
                    getFaculties(),
                    getProgrammes(),
                ]);
                setFaculties(facultiesRes?.data || []);
                setProgrammes(programmesRes?.data || []);
            } catch (err) {
                console.error("Failed to load faculties/programmes:", err);
            }
        };

        loadOptions();
    }, []);

    const handlePost = async (e) => {
        e.preventDefault();

        setPostError("");
        setPostSuccess("");

        if (!title.trim() || !content.trim()) {
            setPostError("Title and content are required.");
            return;
        }

        if (targetType === "FACULTY" && !facultyId) {
            setPostError("Select a faculty for this notice.");
            return;
        }

        if (targetType === "PROGRAMME" && !programmeId) {
            setPostError("Select a programme for this notice.");
            return;
        }

        setPosting(true);

        try {
            const result = await createNotice({
                title: title.trim(),
                content: content.trim(),
                target_type: targetType,
                faculty_id: targetType === "FACULTY" ? Number(facultyId) : null,
                programme_id: targetType === "PROGRAMME" ? Number(programmeId) : null,
                class_id: null,
            });

            if (result?.success) {
                setPostSuccess(result.message || "Notice posted successfully.");
                setTitle("");
                setContent("");
                setTargetType("ALL");
                setFacultyId("");
                setProgrammeId("");
                loadNoticeCount();
            } else {
                setPostError(result?.message || "Unable to post this notice.");
            }
        } catch (err) {
            console.error("Failed to post notice:", err);
            setPostError(
                err?.response?.data?.message || "Unable to connect to the server."
            );
        } finally {
            setPosting(false);
        }
    };

    return (
        <DashboardLayout
            activeLabel="Overview"
            pageTitle="SRC OVERVIEW"
            pageSubtitle="Review requests and manage notices."
            hasNotifications={pendingCount > 0}
        >
            <div className="mt-36">

                <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                    Welcome back, <span className="font-semibold text-gray-800 dark:text-gray-200">{user?.registration_number}</span>.
                </p>

                <section className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <StatCard icon={Hourglass} label="Pending Requests" value={pendingCount} loading={false} />
                    <StatCard icon={Megaphone} label="Total Notices" value={noticeCount} loading={loadingNotices} />
                </section>

                <section className="mb-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                    <div className="mb-4 flex items-center gap-2">
                        <Megaphone size={18} className="text-green-700 dark:text-yellow-500" />
                        <h3 className="text-lg font-bold text-gray-950 dark:text-white">
                            Post a Notice
                        </h3>
                    </div>

                    <form onSubmit={handlePost} className="space-y-4">
                        {postError && (
                            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800/20 dark:bg-red-950/40 dark:text-gray-400">
                                {postError}
                            </div>
                        )}

                        {postSuccess && (
                            <div className="flex items-center gap-1.5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-800/20 dark:bg-green-950/40 dark:text-gray-400">
                                <CheckCircle2 size={14} />
                                {postSuccess}
                            </div>
                        )}

                        <div>
                            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-500">
                                Title
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Notice title"
                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-900
                                outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                                dark:border-white/10 dark:bg-gray-950 dark:text-gray-300 dark:focus:border-gray-600 dark:focus:ring-gray-500"
                                maxLength={200}
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-500">
                                Content
                            </label>
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="Write the full notice text..."
                                rows={4}
                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-900
                                outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                                dark:border-white/10 dark:bg-gray-950 dark:text-gray-300 dark:focus:border-gray-600 dark:focus:ring-gray-500"
                                maxLength={5000}
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-500">
                                Who should see this?
                            </label>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                {TARGET_OPTIONS.map((option) => (
                                    <button
                                        key={option}
                                        type="button"
                                        onClick={() => setTargetType(option)}
                                        className={`rounded-xl border px-4 py-3 text-sm font-medium transition
                                        ${
                                          targetType === option
                                            ? "border-green-600 bg-green-50 text-green-700 dark:border-yellow-500 dark:bg-green-900/20 dark:text-yellow-500"
                                            : "border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-white/10 dark:text-gray-400 dark:hover:bg-gray-800"
                                        }`}
                                    >
                                        {TARGET_LABELS[option]}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {targetType === "FACULTY" && (
                            <div>
                                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-500">
                                    Faculty
                                </label>
                                <select
                                    value={facultyId}
                                    onChange={(e) => setFacultyId(e.target.value)}
                                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-900
                                    outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                                    dark:border-white/10 dark:bg-gray-950 dark:text-gray-300"
                                    required
                                >
                                    <option value="">Select a faculty</option>
                                    {faculties.map((f) => (
                                        <option key={f.faculty_id} value={f.faculty_id}>
                                            {f.faculty_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {targetType === "PROGRAMME" && (
                            <div>
                                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-500">
                                    Programme
                                </label>
                                <select
                                    value={programmeId}
                                    onChange={(e) => setProgrammeId(e.target.value)}
                                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-900
                                    outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                                    dark:border-white/10 dark:bg-gray-950 dark:text-gray-300"
                                    required
                                >
                                    <option value="">Select a programme</option>
                                    {programmes.map((p) => (
                                        <option key={p.programme_id} value={p.programme_id}>
                                            {p.programme_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={posting}
                            className="flex items-center gap-2 rounded-xl bg-green-800 px-5 py-2.5 text-sm font-bold text-gray-200
                            transition hover:bg-green-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Send size={16} />
                            {posting ? "Posting..." : "Post Notice"}
                        </button>
                    </form>
                </section>

                <PendingRequestsQueue
                    onChanged={loadNoticeCount}
                    onCountChange={setPendingCount}
                />

            </div>
        </DashboardLayout>
    );
};