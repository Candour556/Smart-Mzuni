import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getNotices } from "../../services/noticeService";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import {
  EmptyNotices,
  formatNoticeDate,
} from "../../components/notices/EmptyNotices";
import { ArrowRight, AlertCircle, Pin, Clock, Paperclip } from "lucide-react";

const TARGET_LABELS = {
  ALL: "University-wide",
  FACULTY: "Faculty",
  PROGRAMME: "Programme",
  CLASS: "Class",
};

export const NoticeList = () => {
  const navigate = useNavigate();

  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadNotices = async () => {
      try {
        setLoading(true);
        setError("");
        const result = await getNotices();

        if (result?.success) {
          setNotices(result.data || []);
        } else {
          setError(result?.message || "Unable to load notices.");
        }
      } catch (err) {
        console.error("Failed to load notices:", err);
        setError(
          err?.response?.data?.message || "Unable to connect to the server.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadNotices();
  }, []);

  const sortedNotices = [...notices].sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) {
      return b.is_pinned - a.is_pinned;
    }
    return new Date(b.created_at || 0) - new Date(a.created_at || 0);
  });

  return (
    <DashboardLayout
      activeLabel="Notices"
      pageTitle="NOTICES"
      pageSubtitle="Every notice relevant to you, in one place."
      hasNotifications={notices.length > 0}
    >
      <div className="mt-36">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-950 dark:text-white">
            ALL NOTICES
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
            {notices.length} notice{notices.length === 1 ? "" : "s"} available
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-green-600 dark:border-gray-700 dark:border-t-green-500" />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Loading notices...
            </p>
          </div>
        ) : error ? (
          <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/30">
            <AlertCircle size={22} className="shrink-0 text-red-500" />
            <div>
              <h3 className="font-semibold text-red-800 dark:text-red-300">
                Unable to load notices
              </h3>
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            </div>
          </div>
        ) : sortedNotices.length > 0 ? (
          <div className="space-y-4">
            {sortedNotices.map((notice) => (
              <div
                key={notice.notice_id}
                onClick={() => navigate(`/notices/${notice.notice_id}`)}
                className="group cursor-pointer rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all
                                hover:-translate-y-0.5 hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      {notice.is_pinned === 1 && (
                        <span className="flex items-center gap-1 rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-semibold text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-500">
                          <Pin size={12} />
                          Pinned
                        </span>
                      )}
                      <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                        {TARGET_LABELS[notice.target_type] ||
                          notice.target_type}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-500 font-medium">
                        <Clock size={12} />
                        {formatNoticeDate(notice.created_at)}
                      </span>
                    </div>

                    <h3 className="mb-2 truncate text-base font-bold text-gray-950 transition dark:text-white">
                      {notice.title}
                    </h3>

                    <p className="line-clamp-2 text-sm leading-6 text-gray-500 dark:text-gray-400 font-medium">
                      {notice.content}
                    </p>

                    {Number(notice.attachment_count) > 0 && (
                      <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400">
                        <Paperclip size={13} />
                        <span>
                          +{notice.attachment_count}{" "}
                          {Number(notice.attachment_count) === 1
                            ? "file"
                            : "files"}
                        </span>
                      </div>
                    )}
                  </div>
                  <ArrowRight
                    size={20}
                    className="mt-1 shrink-0 text-green-700 transition group-hover:translate-x-1 dark:text-yellow-500"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyNotices />
        )}
      </div>
    </DashboardLayout>
  );
};
