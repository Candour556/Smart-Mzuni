import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Megaphone,
    AlertCircle,
    Send,
    Clock,
    CheckCircle2,
    XCircle,
    Hourglass,
    ArrowRight,
    ShieldAlert,
    Paperclip,
    X,
    FileText,
    Image as ImageIcon,
} from "lucide-react";
import {
    createAnnouncementRequest,
    getMyAnnouncementRequests,
} from "../../services/AnnouncementService";
import { getMyStudentProfile } from "../../services/studentService";
import { getStudentLeaders } from "../../services/LeadershipService";
import { useAuth } from "../../context/AuthContext";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { formatNoticeDate } from "../../components/notices/EmptyNotices";

const TARGET_LABELS = {
    ALL: "University-wide",
    PROGRAMME: "My Programme",
    CLASS: "My Class",
};

const STATUS_STYLES = {
    PENDING: {
        icon: Hourglass,
        label: "Pending",
        classes: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-500",
    },
    APPROVED: {
        icon: CheckCircle2,
        label: "Approved",
        classes: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    },
    REJECTED: {
        icon: XCircle,
        label: "Rejected",
        classes: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    },
};

// ---- Attachment rules ----
const MAX_FILES = 5;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_EXTENSIONS = ["pdf", "doc", "docx", "jpg", "jpeg", "png"];
const ACCEPT_ATTR = ".pdf,.doc,.docx,.jpg,.jpeg,.png";
const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png"];

const getExtension = (filename = "") => {
    const parts = filename.split(".");
    return parts.length > 1 ? parts.pop().toLowerCase() : "";
};

const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const Announcements = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const roleName = user?.role_name;
    const isAdmin = roleName === "Administrator";
    const isSRC = roleName === "SRC Member";

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [targetType, setTargetType] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [submitSuccess, setSubmitSuccess] = useState("");

    const [files, setFiles] = useState([]);
    const [fileError, setFileError] = useState("");
    const fileInputRef = useRef(null);

    const [studentProfile, setStudentProfile] = useState(null);
    const [isClassRep, setIsClassRep] = useState(false);
    const [checkingPermissions, setCheckingPermissions] = useState(true);

    const [requests, setRequests] = useState([]);
    const [loadingRequests, setLoadingRequests] = useState(true);
    const [requestsError, setRequestsError] = useState("");

    const loadRequests = async () => {
        try {
            setLoadingRequests(true);
            setRequestsError("");

            const result = await getMyAnnouncementRequests();

            if (result?.success) {
                setRequests(result.data || []);
            } else {
                setRequestsError(result?.message || "Unable to load your requests.");
            }
        } catch (err) {
            console.error("Failed to load announcement requests:", err);
            setRequestsError(
                err?.response?.data?.message ||
                    "Unable to connect to the server."
            );
        } finally {
            setLoadingRequests(false);
        }
    };

    useEffect(() => {
        const loadPermissions = async () => {
            try {
                setCheckingPermissions(true);

                try {
                    const profileResult = await getMyStudentProfile();
                    if (profileResult?.success) {
                        setStudentProfile(profileResult.data);
                    }
                } catch (err) {
                    // No academic profile yet — fine, just no PROGRAMME/CLASS options
                }

                if (!isAdmin && !isSRC) {
                    const leadersResult = await getStudentLeaders();
                    if (leadersResult?.success) {
                        const ownClassRep = (leadersResult.data || []).find(
                            (leader) =>
                                leader.registration_number === user?.registration_number &&
                                leader.position_name === "CLASS_REP" &&
                                leader.is_active === 1
                        );
                        setIsClassRep(Boolean(ownClassRep));
                    }
                }
            } finally {
                setCheckingPermissions(false);
            }
        };

        loadPermissions();
        loadRequests();
    }, []);

    const availableTargets = isAdmin
        ? ["ALL", "PROGRAMME", "CLASS"]
        : isSRC
        ? ["ALL", "PROGRAMME"]
        : isClassRep
        ? ["CLASS"]
        : [];

    useEffect(() => {
        if (availableTargets.length > 0 && !availableTargets.includes(targetType)) {
            setTargetType(availableTargets[0]);
        }
    }, [isAdmin, isSRC, isClassRep]);

    const canSubmit = availableTargets.length > 0;

    // ---- File handling ----
    const handleFilesSelected = (e) => {
        const incoming = Array.from(e.target.files || []);

        // Reset the input so selecting the same file again still fires onChange
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

        if (incoming.length === 0) return;

        const errors = [];
        const next = [...files];
        let limitReported = false;

        for (const file of incoming) {
            const ext = getExtension(file.name);

            if (!ALLOWED_EXTENSIONS.includes(ext)) {
                errors.push(`"${file.name}" is not a supported file type.`);
                continue;
            }

            if (file.size > MAX_FILE_SIZE) {
                errors.push(`"${file.name}" is larger than 10 MB.`);
                continue;
            }

            const isDuplicate = next.some(
                (existing) =>
                    existing.name === file.name &&
                    existing.size === file.size &&
                    existing.lastModified === file.lastModified
            );
            if (isDuplicate) {
                continue;
            }

            if (next.length >= MAX_FILES) {
                if (!limitReported) {
                    errors.push(`You can attach a maximum of ${MAX_FILES} files.`);
                    limitReported = true;
                }
                continue;
            }

            next.push(file);
        }

        setFiles(next);
        setFileError(errors.join(" "));
    };

    const handleRemoveFile = (indexToRemove) => {
        setFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
        setFileError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSubmitError("");
        setSubmitSuccess("");

        if (!title.trim() || !content.trim()) {
            setSubmitError("Title and content are required.");
            return;
        }

        if (targetType === "PROGRAMME" && !studentProfile?.programme_id) {
            setSubmitError("Complete your academic profile to target your programme.");
            return;
        }

        if (targetType === "CLASS" && !studentProfile?.class_id) {
            setSubmitError("You don't have a class assigned yet.");
            return;
        }

        setSubmitting(true);

        try {
            // FormData is required for file uploads.
            // Null values are omitted (FormData would send them as the string "null").
            const formData = new FormData();
            formData.append("title", title.trim());
            formData.append("content", content.trim());
            formData.append("target_type", targetType);

            if (targetType === "PROGRAMME") {
                formData.append("programme_id", studentProfile.programme_id);
            }

            if (targetType === "CLASS") {
                formData.append("class_id", studentProfile.class_id);
            }

            files.forEach((file) => {
                formData.append("attachments", file);
            });

            const result = await createAnnouncementRequest(formData);

            if (result?.success) {
                setSubmitSuccess(result.message || "Request submitted successfully.");
                setTitle("");
                setContent("");
                setFiles([]);
                setFileError("");
                if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                }
                loadRequests();
            } else {
                setSubmitError(result?.message || "Unable to submit request.");
            }
        } catch (err) {
            console.error("Failed to submit announcement request:", err);
            setSubmitError(
                err?.response?.data?.message ||
                    "Unable to connect to the server."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <DashboardLayout
            activeLabel="Announcements"
            pageTitle="ANNOUNCEMENTS"
            pageSubtitle="Submit a request and track its status."
        >
            <div className="mt-36">

                {checkingPermissions ? (
                    <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-green-600 dark:border-gray-700 dark:border-t-green-500" />
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Checking permissions...
                        </p>
                    </div>
                ) : canSubmit ? (
                    <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                        <div className="mb-4 flex items-center gap-2">
                            <Megaphone size={18} className="text-green-700 dark:text-yellow-500" />
                            <h3 className="text-lg font-bold text-gray-950 dark:text-white">
                                Submit a Request
                            </h3>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {submitError && (
                                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800/20 dark:bg-red-950/40 dark:text-gray-400">
                                    {submitError}
                                </div>
                            )}

                            {submitSuccess && (
                                <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-800/20 dark:bg-green-950/40 dark:text-gray-400">
                                    {submitSuccess}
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
                                    placeholder="What is this announcement about?"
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
                                    placeholder="Write the full announcement text..."
                                    rows={4}
                                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-900
                                    outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                                    dark:border-white/10 dark:bg-gray-950 dark:text-gray-300 dark:focus:border-gray-600 dark:focus:ring-gray-500"
                                    maxLength={5000}
                                    required
                                />
                            </div>

                            {/* Attachments */}
                            <div>
                                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-500">
                                    Attachments (optional)
                                </label>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept={ACCEPT_ATTR}
                                    multiple
                                    onChange={handleFilesSelected}
                                    className="hidden"
                                />

                                <div className="flex flex-wrap items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={files.length >= MAX_FILES || submitting}
                                        className="flex items-center gap-2 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700
                                        transition hover:bg-gray-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50
                                        dark:border-white/10 dark:text-gray-300 dark:hover:bg-gray-800"
                                    >
                                        <Paperclip size={16} />
                                        Attach files
                                    </button>
                                    <span className="text-xs text-gray-500 dark:text-gray-500">
                                        PDF, DOC, DOCX, JPG, PNG · Max {MAX_FILES} files · 10 MB each
                                    </span>
                                </div>

                                {fileError && (
                                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-800/20 dark:bg-red-950/40 dark:text-gray-400">
                                        <AlertCircle size={16} className="mt-0.5 shrink-0" />
                                        <span>{fileError}</span>
                                    </div>
                                )}

                                {files.length > 0 && (
                                    <ul className="mt-3 space-y-2">
                                        {files.map((file, index) => {
                                            const isImage = IMAGE_EXTENSIONS.includes(getExtension(file.name));
                                            const FileIcon = isImage ? ImageIcon : FileText;

                                            return (
                                                <li
                                                    key={`${file.name}-${file.size}-${file.lastModified}`}
                                                    className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 transition-colors dark:border-white/10 dark:bg-gray-950"
                                                >
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                                                        <FileIcon size={18} />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-300">
                                                            {file.name}
                                                        </p>
                                                        <p className="text-xs text-gray-500 dark:text-gray-500">
                                                            {formatFileSize(file.size)}
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveFile(index)}
                                                        disabled={submitting}
                                                        aria-label={`Remove ${file.name}`}
                                                        className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-200 hover:text-red-600
                                                        disabled:cursor-not-allowed disabled:opacity-50
                                                        dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-red-400"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}

                                {files.length > 0 && (
                                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-500">
                                        {files.length} of {MAX_FILES} files selected
                                    </p>
                                )}
                            </div>

                            {availableTargets.length > 1 && (
                                <div>
                                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-500">
                                        Who should see this?
                                    </label>
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                        {availableTargets.map((option) => {
                                            const disabled =
                                                (option === "PROGRAMME" && !studentProfile?.programme_id) ||
                                                (option === "CLASS" && !studentProfile?.class_id);

                                            return (
                                                <button
                                                    key={option}
                                                    type="button"
                                                    disabled={disabled}
                                                    onClick={() => setTargetType(option)}
                                                    className={`rounded-xl border px-4 py-3 text-sm font-medium transition
                                                    ${
                                                      targetType === option
                                                        ? "border-green-600 bg-green-50 text-green-700 dark:border-yellow-500 dark:bg-green-900/20 dark:text-yellow-500"
                                                        : "border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-white/10 dark:text-gray-400 dark:hover:bg-gray-800"
                                                    }
                                                    ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
                                                >
                                                    {TARGET_LABELS[option]}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {availableTargets.length === 1 && (
                                <div className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                                    This will be sent as a{" "}
                                    <span className="font-semibold">
                                        {TARGET_LABELS[availableTargets[0]]}
                                    </span>{" "}
                                    request.
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex items-center gap-2 rounded-xl bg-green-800 px-5 py-2.5 text-sm font-bold text-gray-200
                                transition hover:bg-green-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Send size={16} />
                                {submitting ? "Submitting..." : "Submit Request"}
                            </button>
                        </form>
                    </section>
                ) : (
                    <section className="mb-6 flex items-start gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                            <ShieldAlert size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-950 dark:text-white">
                                Submitting requires a leadership role
                            </h3>
                            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                Only class representatives, SRC members, and
                                administrators can submit announcement
                                requests. If you'd like something announced,
                                contact your class representative or SRC.
                            </p>
                        </div>
                    </section>
                )}

                <section>
                    <div className="mb-4">
                        <h3 className="text-lg font-bold text-gray-950 dark:text-white">
                            My Requests
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Track the status of what you've submitted.
                        </p>
                    </div>

                    {loadingRequests ? (
                        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
                            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-green-600 dark:border-gray-700 dark:border-t-green-500" />
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Loading your requests...
                            </p>
                        </div>
                    ) : requestsError ? (
                        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/30">
                            <AlertCircle size={22} className="shrink-0 text-red-500" />
                            <div>
                                <h3 className="font-semibold text-red-800 dark:text-red-300">
                                    Unable to load your requests
                                </h3>
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {requestsError}
                                </p>
                            </div>
                        </div>
                    ) : requests.length > 0 ? (
                        <div className="space-y-4">
                            {requests.map((request) => {
                                const status = STATUS_STYLES[request.status] || STATUS_STYLES.PENDING;
                                const StatusIcon = status.icon;

                                return (
                                    <div
                                        key={request.request_id}
                                        className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900"
                                    >
                                        <div className="mb-2 flex flex-wrap items-center gap-2">
                                            <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${status.classes}`}>
                                                <StatusIcon size={12} />
                                                {status.label}
                                            </span>
                                            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                                                {TARGET_LABELS[request.target_type] || request.target_type}
                                            </span>
                                            <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-500">
                                                <Clock size={12} />
                                                {formatNoticeDate(request.created_at)}
                                            </span>
                                        </div>

                                        <h4 className="mb-1 text-base font-bold text-gray-950 dark:text-white">
                                            {request.title}
                                        </h4>
                                        <p className="line-clamp-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                            {request.content}
                                        </p>

                                        {request.status === "REJECTED" && request.rejection_reason && (
                                            <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-800/20 dark:bg-red-950/40 dark:text-red-400">
                                                <span className="font-semibold">Reason: </span>
                                                {request.rejection_reason}
                                            </div>
                                        )}

                                        {request.status === "APPROVED" && request.created_notice_id && (
                                            <button
                                                onClick={() => navigate(`/notices/${request.created_notice_id}`)}
                                                className="mt-3 flex items-center gap-1 text-sm font-semibold text-green-700 transition hover:text-green-800 dark:text-yellow-500"
                                            >
                                                View published notice
                                                <ArrowRight size={14} />
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center transition-colors dark:border-gray-700 dark:bg-gray-900">
                            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                                <Megaphone size={25} className="text-gray-400 dark:text-gray-500" />
                            </div>
                            <h3 className="font-semibold text-gray-800 dark:text-white">
                                No requests yet
                            </h3>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                {canSubmit
                                    ? "Submit your first request using the form above."
                                    : "You haven't submitted any requests."}
                            </p>
                        </div>
                    )}
                </section>

            </div>
        </DashboardLayout>
    );
};