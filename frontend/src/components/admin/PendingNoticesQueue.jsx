import { useEffect, useState } from "react";
import {
    Hourglass,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Clock,
} from "lucide-react";
import { formatNoticeDate } from "../notices/EmptyNotices";
import {
    getAllAnnouncementRequests,
    approveAnnouncementRequest,
    rejectAnnouncementRequest,
} from "../../services/AnnouncementService";

const TARGET_LABELS = {
    ALL: "University-wide",
    FACULTY: "Faculty",
    PROGRAMME: "Programme",
    CLASS: "Class",
};

// Shared by the Administrator and SRC Member overview pages — both
// roles are authorized to approve/reject on the backend already.
// `onChanged` fires after a successful approve/reject so the parent
// page can refresh its own stats. `onCountChange` fires whenever the
// pending count is known, so the parent can show it in a stat card
// without fetching the same data twice.
export const PendingRequestsQueue = ({ onChanged, onCountChange }) => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [actionLoadingId, setActionLoadingId] = useState(null);
    const [rejectingId, setRejectingId] = useState(null);
    const [rejectReason, setRejectReason] = useState("");
    const [actionError, setActionError] = useState("");

    const loadRequests = async () => {
        try {
            setLoading(true);
            setError("");

            const result = await getAllAnnouncementRequests();

            if (result?.success) {
                const data = result.data || [];
                setRequests(data);
                onCountChange?.(data.filter((r) => r.status === "PENDING").length);
            } else {
                setError(result?.message || "Unable to load announcement requests.");
            }
        } catch (err) {
            console.error("Failed to load announcement requests:", err);
            setError(
                err?.response?.data?.message || "Unable to connect to the server."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRequests();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const pendingRequests = requests.filter((r) => r.status === "PENDING");

    const handleApprove = async (requestId) => {
        setActionError("");
        setActionLoadingId(requestId);

        try {
            const result = await approveAnnouncementRequest(requestId);

            if (result?.success) {
                await loadRequests();
                onChanged?.();
            } else {
                setActionError(result?.message || "Unable to approve this request.");
            }
        } catch (err) {
            console.error("Failed to approve request:", err);
            setActionError(
                err?.response?.data?.message || "Unable to connect to the server."
            );
        } finally {
            setActionLoadingId(null);
        }
    };

    const openReject = (requestId) => {
        setActionError("");
        setRejectReason("");
        setRejectingId(requestId);
    };

    const cancelReject = () => {
        setRejectingId(null);
        setRejectReason("");
    };

    const confirmReject = async (requestId) => {
        if (!rejectReason.trim()) {
            setActionError("A rejection reason is required.");
            return;
        }

        setActionError("");
        setActionLoadingId(requestId);

        try {
            const result = await rejectAnnouncementRequest(requestId, rejectReason.trim());

            if (result?.success) {
                setRejectingId(null);
                setRejectReason("");
                await loadRequests();
                onChanged?.();
            } else {
                setActionError(result?.message || "Unable to reject this request.");
            }
        } catch (err) {
            console.error("Failed to reject request:", err);
            setActionError(
                err?.response?.data?.message || "Unable to connect to the server."
            );
        } finally {
            setActionLoadingId(null);
        }
    };

    return (
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-4 flex items-center gap-2">
                <Hourglass size={18} className="text-green-700 dark:text-yellow-500" />
                <h3 className="text-lg font-bold text-gray-950 dark:text-white">
                    Pending Announcement Requests
                </h3>
                <span className="ml-auto rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-semibold text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-500">
                    {pendingRequests.length}
                </span>
            </div>

            {actionError && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800/20 dark:bg-red-950/40 dark:text-gray-400">
                    {actionError}
                </div>
            )}

            {loading ? (
                <div className="p-8 text-center">
                    <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-green-600 dark:border-gray-700 dark:border-t-green-500" />
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Loading requests...
                    </p>
                </div>
            ) : error ? (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/30">
                    <AlertCircle size={22} className="shrink-0 text-red-500" />
                    <div>
                        <h4 className="font-semibold text-red-800 dark:text-red-300">
                            Unable to load requests
                        </h4>
                        <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                            {error}
                        </p>
                    </div>
                </div>
            ) : pendingRequests.length > 0 ? (
                <div className="space-y-4">
                    {pendingRequests.map((request) => {
                        const isBusy = actionLoadingId === request.request_id;
                        const isRejecting = rejectingId === request.request_id;

                        return (
                            <div
                                key={request.request_id}
                                className="rounded-xl border border-gray-100 p-5 dark:border-gray-800"
                            >
                                <div className="mb-2 flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                                        {TARGET_LABELS[request.target_type] || request.target_type}
                                    </span>
                                    {request.faculty_name && (
                                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                                            {request.faculty_name}
                                        </span>
                                    )}
                                    {request.programme_name && (
                                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                                            {request.programme_name}
                                        </span>
                                    )}
                                    {request.class_name && (
                                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                                            {request.class_name}
                                        </span>
                                    )}
                                    <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-500">
                                        <Clock size={12} />
                                        {formatNoticeDate(request.created_at)}
                                    </span>
                                </div>

                                <h4 className="mb-1 text-base font-bold text-gray-950 dark:text-white">
                                    {request.title}
                                </h4>
                                <p className="mb-1 text-xs text-gray-500 dark:text-gray-500">
                                    Submitted by {request.submitted_by_registration_number}
                                </p>
                                <p className="text-sm leading-6 text-gray-600 dark:text-gray-400">
                                    {request.content}
                                </p>

                                {isRejecting ? (
                                    <div className="mt-4 space-y-3">
                                        <textarea
                                            value={rejectReason}
                                            onChange={(e) => setRejectReason(e.target.value)}
                                            placeholder="Reason for rejecting this request..."
                                            rows={2}
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900
                                            outline-none transition focus:border-red-500 focus:ring-1 focus:ring-red-500/20
                                            dark:border-white/10 dark:bg-gray-950 dark:text-gray-300"
                                        />
                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => confirmReject(request.request_id)}
                                                disabled={isBusy}
                                                className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white
                                                transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                <XCircle size={15} />
                                                {isBusy ? "Rejecting..." : "Confirm Reject"}
                                            </button>
                                            <button
                                                onClick={cancelReject}
                                                disabled={isBusy}
                                                className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700
                                                transition hover:bg-gray-50 dark:border-white/10 dark:text-gray-400 dark:hover:bg-gray-800"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="mt-4 flex gap-3">
                                        <button
                                            onClick={() => handleApprove(request.request_id)}
                                            disabled={isBusy}
                                            className="flex items-center gap-2 rounded-xl bg-green-700 px-4 py-2 text-sm font-bold text-white
                                            transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60
                                            dark:bg-green-900/40 dark:text-yellow-500 dark:hover:bg-green-700"
                                        >
                                            <CheckCircle2 size={15} />
                                            {isBusy ? "Approving..." : "Approve"}
                                        </button>
                                        <button
                                            onClick={() => openReject(request.request_id)}
                                            disabled={isBusy}
                                            className="flex items-center gap-2 rounded-xl border border-red-300 px-4 py-2 text-sm font-semibold text-red-600
                                            transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60
                                            dark:border-red-900/40 dark:text-red-400 dark:hover:bg-red-950/30"
                                        >
                                            <XCircle size={15} />
                                            Reject
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="py-10 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                        <Hourglass size={25} className="text-gray-400 dark:text-gray-500" />
                    </div>
                    <h4 className="font-semibold text-gray-800 dark:text-white">
                        No pending requests
                    </h4>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        You're all caught up.
                    </p>
                </div>
            )}
        </section>
    );
};