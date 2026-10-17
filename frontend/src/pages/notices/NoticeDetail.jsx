import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  AlertCircle,
  Pin,
  Clock,
  User,
  Paperclip,
  FileText,
  Download,
  Trash2,
} from "lucide-react";
import {
    getNoticeById,
    downloadNoticeAttachment,
    deleteNotice,
    toggleNoticePin
} from "../../services/noticeService";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { formatNoticeDate } from "../../components/notices/EmptyNotices";
import { useAuth } from "../../context/AuthContext";

const TARGET_LABELS = {
  ALL: "University-wide",
  FACULTY: "Faculty",
  PROGRAMME: "Programme",
  CLASS: "Class",
};

// ---- Attachments ----
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const getAttachmentUrl = (attachment) =>
  `${API_BASE_URL}/uploads/announcement-attachments/${encodeURIComponent(
    attachment.stored_name,
  )}`;

const isImageAttachment = (attachment) =>
  ["image/jpeg", "image/png"].includes(attachment.mime_type);

const formatFileSize = (bytes) => {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getFileTypeLabel = (attachment) => {
  if (attachment.mime_type === "application/pdf") return "PDF";

  if (attachment.mime_type === "application/msword") {
    return "DOC";
  }

  if (
    attachment.mime_type ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return "DOCX";
  }

  if (attachment.mime_type === "image/jpeg") return "JPG";
  if (attachment.mime_type === "image/png") return "PNG";

  return "FILE";
};

export const NoticeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user } = useAuth();

  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [downloadingId, setDownloadingId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [pinning, setPinning] = useState(false);

  const canDeleteNotice =
    user?.role_name === "Administrator" || user?.role_name === "SRC Member";

  useEffect(() => {
    const loadNotice = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getNoticeById(id);

        if (result?.success) {
          setNotice(result.data);
        } else {
          setError(result?.message || "Unable to load this notice.");
        }
      } catch (err) {
        console.error("Failed to load notice:", err);

        const message =
          err?.response?.status === 404
            ? "This notice doesn't exist, has expired, or isn't available to you."
            : err?.response?.data?.message ||
              "Unable to connect to the server.";

        setError(message);
      } finally {
        setLoading(false);
      }
    };

    loadNotice();
  }, [id]);

  const handleDownload = async (attachment) => {
    try {
      setDownloadingId(attachment.attachment_id);

      await downloadNoticeAttachment(attachment.attachment_id);
    } catch (error) {
      console.error("Failed to download attachment:", error);

      alert(
        error?.response?.data?.message || "Unable to download this attachment.",
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);

      const result = await deleteNotice(id);

      if (!result?.success) {
        throw new Error(result?.message || "Unable to delete this notice.");
      }

      setShowDeleteModal(false);

      navigate("/notices", {
        replace: true,
      });
    } catch (error) {
      console.error("Failed to delete notice:", error);

      alert(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to delete this notice.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleTogglePin = async () => {
    try {
        setPinning(true);

        const result = await toggleNoticePin(id);

        if (!result?.success) {
            throw new Error(
                result?.message ||
                    "Unable to change notice pin status."
            );
        }

        setNotice((previous) => ({
            ...previous,
            is_pinned: result.is_pinned
        }));

    } catch (error) {
        console.error(
            "Failed to change notice pin status:",
            error
        );

        alert(
            error?.response?.data?.message ||
                error?.message ||
                "Unable to change notice pin status."
        );
    } finally {
        setPinning(false);
    }
};

  const attachments = notice?.attachments || [];

  return (
    <DashboardLayout
      activeLabel="Notices"
      pageTitle="NOTICE"
      pageSubtitle="Full details of this notice."
    >
      <div className="mt-36">
        <div className="mb-6 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate("/notices")}
            className="flex items-center gap-2 text-sm font-semibold text-green-700 transition hover:text-green-800 dark:text-yellow-500"
          >
            <ArrowLeft size={16} />
            Back to all notices
          </button>

          <div className="flex items-center gap-3">

    {/* PIN BUTTON */}
    {canDeleteNotice && notice && (
        <button
            type="button"
            onClick={handleTogglePin}
            disabled={pinning || deleting}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                notice.is_pinned
                    ? "border-yellow-300 bg-yellow-50 text-yellow-700 hover:bg-yellow-100 dark:border-yellow-700/50 dark:bg-yellow-950/30 dark:text-yellow-400 dark:hover:bg-yellow-950/50"
                    : "border-gray-200 bg-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
            }`}
        >
            {pinning ? (
                <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    {notice.is_pinned ? "Unpinning..." : "Pinning..."}
                </>
            ) : (
                <>
                    <Pin size={16} />
                    {notice.is_pinned ? "Unpin Notice" : "Pin Notice"}
                </>
            )}
        </button>
    )}

    {/* DELETE BUTTON */}
    {canDeleteNotice && notice && (
        <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            disabled={deleting}
            className="flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/20"
        >
            {deleting ? (
                <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-300 border-t-red-600" />
                    Deleting...
                </>
            ) : (
                <>
                    <Trash2 size={16} />
                    Delete Notice
                </>
            )}
        </button>
    )}

</div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-green-600 dark:border-gray-700 dark:border-t-green-500" />

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Loading notice...
            </p>
          </div>
        ) : error ? (
          <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/30">
            <AlertCircle size={22} className="shrink-0 text-red-500" />

            <div>
              <h3 className="font-semibold text-red-800 dark:text-red-300">
                Unable to load notice
              </h3>

              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            </div>
          </div>
        ) : notice ? (
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
            <div className="p-6 sm:p-8">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {notice.is_pinned === 1 && (
                  <span className="flex items-center gap-1 rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-500">
                    <Pin size={12} />
                    Pinned
                  </span>
                )}

                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-600 dark:bg-green-900/40 dark:text-yellow-500">
                  {TARGET_LABELS[notice.target_type] || notice.target_type}
                </span>

                {notice.faculty_name && (
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                    {notice.faculty_name}
                  </span>
                )}

                {notice.programme_name && (
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                    {notice.programme_name}
                  </span>
                )}

                {notice.class_name && (
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                    {notice.class_name}
                  </span>
                )}
              </div>

              <h1 className="mb-4 text-2xl font-bold text-gray-950 dark:text-white sm:text-3xl">
                {notice.title}
              </h1>

              <div className="mb-6 flex flex-wrap items-center gap-4 border-b border-gray-100 pb-6 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
                <div className="flex items-center gap-1.5">
                  <User size={14} />
                  {notice.posted_by_role_name}
                </div>

                <div className="flex items-center gap-1.5">
                  <Clock size={14} />
                  {formatNoticeDate(notice.created_at)}
                </div>
              </div>

              <p className="whitespace-pre-line text-base leading-7 text-gray-700 dark:text-gray-300">
                {notice.content}
              </p>

              {attachments.length > 0 && (
                <div className="mt-8 border-t border-gray-100 pt-6 dark:border-gray-800">
                  <div className="mb-4 flex items-center gap-2">
                    <Paperclip
                      size={16}
                      className="text-green-700 dark:text-yellow-500"
                    />

                    <h2 className="text-sm font-bold uppercase tracking-wide text-gray-950 dark:text-white">
                      Attachments ({attachments.length})
                    </h2>
                  </div>

                  <ul className="space-y-2">
                    {attachments.map((attachment) => {
                      const url = getAttachmentUrl(attachment);

                      const isImage = isImageAttachment(attachment);

                      const isDownloading =
                        downloadingId === attachment.attachment_id;

                      return (
                        <li
                          key={attachment.attachment_id}
                          className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-2.5 transition
                                                        hover:border-green-600 hover:bg-green-50
                                                        dark:border-white/10 dark:bg-gray-950 dark:hover:border-yellow-500 dark:hover:bg-gray-800"
                        >
                          {isImage ? (
                            <img
                              src={url}
                              alt={attachment.original_name}
                              loading="lazy"
                              className="h-12 w-12 shrink-0 rounded-lg border border-gray-200 object-cover dark:border-white/10"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                              <FileText size={22} />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-300">
                              {attachment.original_name}
                            </p>

                            <p className="text-xs text-gray-500 dark:text-gray-500">
                              {getFileTypeLabel(attachment)}

                              {attachment.file_size
                                ? ` · ${formatFileSize(attachment.file_size)}`
                                : ""}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDownload(attachment)}
                            disabled={isDownloading}
                            className="flex shrink-0 items-center gap-2 rounded-lg border border-green-200 bg-white px-3 py-2 text-xs font-semibold text-green-700 transition
                                                            hover:border-green-600 hover:bg-green-50
                                                            disabled:cursor-not-allowed disabled:opacity-50
                                                            dark:border-yellow-500/30 dark:bg-gray-900 dark:text-yellow-500
                                                            dark:hover:border-yellow-500 dark:hover:bg-yellow-500/10"
                          >
                            {isDownloading ? (
                              <>
                                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-gray-300 border-t-green-700 dark:border-gray-600 dark:border-t-yellow-500" />
                                Downloading...
                              </>
                            ) : (
                              <>
                                <Download size={15} />
                                Download
                              </>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ) : null}

        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-800 dark:bg-gray-900">
              <div className="mb-5 flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                  <Trash2 size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-950 dark:text-white">
                    Delete Notice?
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-gray-500 dark:text-gray-400">
                    Are you sure you want to delete this notice? This action
                    cannot be undone.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/60">
                <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                  {notice?.title}
                </p>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleting}
                  className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deleting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-300 border-t-white" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      Delete Notice
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
