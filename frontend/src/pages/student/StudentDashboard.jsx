import {
  Clock,
  AlertCircle,
  ArrowRight,
  GraduationCap,
  School,
  Layers,
  Paperclip,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getNotices } from "../../services/noticeService";
import { getMyStudentProfile } from "../../services/studentService";
import { useAuth } from "../../context/AuthContext";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import {
  EmptyNotices,
  formatNoticeDate,
} from "../../components/notices/EmptyNotices";

export const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [notices, setNotices] = useState([]);
  const [loadingNotices, setLoadingNotices] = useState(true);
  const [noticeError, setNoticeError] = useState("");

  const [studentProfile, setStudentProfile] = useState(null);
  const [profileComplete, setProfileComplete] = useState(true);
  const [checkingProfile, setCheckingProfile] = useState(true);

  const registrationNumber = user?.registration_number || "Student";

  const roleName = user?.role_name || "Student";

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) {
      return "Good morning 🌅";
    }

    if (hour >= 12 && hour < 17) {
      return "Good afternoon ☀️";
    }

    if (hour >= 17 && hour < 21) {
      return "Good evening 🌆";
    }

    return "Good night 🌙";
  };

  // ==========================================
  // LOAD STUDENT ACADEMIC PROFILE
  // ==========================================

  useEffect(() => {
    const checkProfile = async () => {
      try {
        setCheckingProfile(true);

        const result = await getMyStudentProfile();

        if (result?.success) {
          setStudentProfile(result.data);
          setProfileComplete(true);
        } else {
          setStudentProfile(null);
          setProfileComplete(false);
        }
      } catch (error) {
        if (error?.response?.status === 404) {
          setStudentProfile(null);
          setProfileComplete(false);
        } else {
          console.error("Failed to check academic profile:", error);
        }
      } finally {
        setCheckingProfile(false);
      }
    };

    checkProfile();
  }, []);

  // ==========================================
  // LOAD NOTICES
  // ==========================================

  useEffect(() => {
    const loadNotices = async () => {
      try {
        setLoadingNotices(true);
        setNoticeError("");

        const result = await getNotices();

        if (result?.success) {
          setNotices(result.data || []);
        } else {
          setNoticeError(result?.message || "Unable to load notices.");
        }
      } catch (error) {
        console.error("Failed to load notices:", error);

        setNoticeError(
          error?.response?.data?.message || "Unable to connect to the server.",
        );
      } finally {
        setLoadingNotices(false);
      }
    };

    loadNotices();
  }, []);

  // ==========================================
  // NOTICE DATA
  // ==========================================

  const latestNotices = [...notices]
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    .slice(0, 5);

  const featuredNotice = latestNotices.length > 0 ? latestNotices[0] : null;

  const feedNotices = latestNotices.slice(1);

  return (
    <DashboardLayout
      activeLabel="Dashboard"
      hasNotifications={notices.length > 0}
    >
      {/* ==========================================
          PROFILE COMPLETION WARNING
      ========================================== */}

      {!checkingProfile && !profileComplete && (
        <section className="mb-8 mt-36">
          <div
            className="flex flex-col gap-4 rounded-2xl border
            border-yellow-600/30 bg-yellow-50 p-5 shadow-sm
            dark:border-yellow-500/20 dark:bg-yellow-900/10
            sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center
                justify-center rounded-xl bg-yellow-500/20
                text-yellow-600 dark:text-yellow-500"
              >
                <GraduationCap size={22} />
              </div>

              <div>
                <h3 className="font-bold text-gray-950 dark:text-white">
                  Complete your academic profile
                </h3>

                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  Add your programme and year of study so you receive notices
                  and announcements relevant to you.
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate("/profile")}
              className="flex shrink-0 items-center justify-center
              gap-2 rounded-xl bg-green-700 px-5 py-2.5
              text-sm font-semibold text-gray-100 transition
              hover:bg-green-800 dark:bg-green-900/40
              dark:text-yellow-500 dark:hover:bg-green-700"
            >
              Complete Profile
              <ArrowRight size={16} />
            </button>
          </div>
        </section>
      )}

      {/* ==========================================
          WELCOME SECTION
      ========================================== */}

      <section
        className={`mb-8 ${profileComplete || checkingProfile ? "mt-36" : ""}`}
      >
        <div
          className="rounded-2xl bg-green-700 p-6
          shadow-lg dark:bg-green-900/40 dark:text-white"
        >
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <p className="mb-2 text-xl font-bold text-yellow-500">
                {getGreeting()}
              </p>
              <h2 className="text-4xl font-bold uppercase text-white md:text-3xl">
                {roleName}
              </h2>

              <p className="mt-3 max-w-xl text-sm font-medium text-green-100">
                Keep up with the latest notices, announcements and important
                information from Mzuzu University.
              </p>

              {/* Academic Information */}

              {studentProfile && (
                <div className="mt-5 flex flex-wrap gap-3">
                  {studentProfile.programme_name && (
                    <div
                      className="flex items-center gap-2 rounded-xl
                      bg-white/10 px-3 py-2 text-xs font-medium
                      text-white backdrop-blur-sm"
                    >
                      <GraduationCap size={15} />
                      <span>{studentProfile.programme_name}</span>
                    </div>
                  )}

                  {studentProfile.faculty_name && (
                    <div
                      className="flex items-center gap-2 rounded-xl
                      bg-white/10 px-3 py-2 text-xs font-medium
                      text-white backdrop-blur-sm"
                    >
                      <School size={15} />
                      <span>{studentProfile.faculty_name}</span>
                    </div>
                  )}

                  {studentProfile.year_of_study && (
                    <div
                      className="flex items-center gap-2 rounded-xl
                      bg-white/10 px-3 py-2 text-xs font-medium
                      text-white backdrop-blur-sm"
                    >
                      <Layers size={15} />
                      <span>Year {studentProfile.year_of_study}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          FEATURED NOTICE
      ========================================== */}

      <section className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-950 dark:text-white">
              FEATURED NOTICE
            </h2>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              The latest important notice
            </p>
          </div>
        </div>

        {loadingNotices ? (
          <div
            className="rounded-2xl border border-gray-200
            bg-white p-8 text-center shadow-sm transition-colors
            dark:border-gray-800 dark:bg-gray-900"
          >
            <div
              className="mx-auto mb-3 h-8 w-8 animate-spin
              rounded-full border-4 border-gray-200
              border-t-green-600 dark:border-gray-700
              dark:border-t-green-500"
            />

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Loading notices...
            </p>
          </div>
        ) : noticeError ? (
          <div
            className="flex items-start gap-3 rounded-2xl
            border border-red-200 bg-red-50 p-5
            dark:border-red-900/50 dark:bg-red-950/30"
          >
            <AlertCircle size={22} className="shrink-0 text-red-500" />

            <div>
              <h3 className="font-semibold text-red-800 dark:text-red-300">
                Unable to load notices
              </h3>

              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {noticeError}
              </p>
            </div>
          </div>
        ) : featuredNotice ? (
          <div
            className="overflow-hidden rounded-2xl border
            border-gray-400 bg-white shadow-sm transition-colors
            dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="p-6">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span
                  className="rounded-full bg-green-100 px-3 py-1
                  text-xs font-semibold text-green-600
                  dark:bg-green-900/40 dark:text-yellow-500"
                >
                  Latest
                </span>
              </div>

              <h3
                className="mb-3 text-xl font-bold text-gray-950
                dark:text-yellow-500"
              >
                {featuredNotice.title}
              </h3>

              <p
                className="line-clamp-3 text-sm font-medium
                leading-6 text-gray-600 dark:text-white"
              >
                {featuredNotice.content}
              </p>


<div
  className="mt-6 flex flex-wrap items-center
  justify-between gap-4"
>
  <div className="flex items-center gap-3">
    {Number(featuredNotice.attachment_count) > 0 && (
      <span
        className="flex items-center gap-1.5 text-xs
        font-semibold text-gray-500 dark:text-gray-400"
      >
        <Paperclip size={13} />
        +{featuredNotice.attachment_count}{" "}
        {Number(featuredNotice.attachment_count) === 1
          ? "file"
          : "files"}
      </span>
    )}

    <span
      className="flex items-center gap-1.5 text-xs
      font-medium text-gray-500 dark:text-gray-400"
    >
      <Clock size={13} />
      {formatNoticeDate(featuredNotice.created_at)}
    </span>
  </div>

  <button
    onClick={() =>
      navigate(`/notices/${featuredNotice.notice_id}`)
    }
    className="flex items-center gap-2 rounded-xl
    bg-green-700 px-4 py-2.5 text-sm font-semibold
    text-gray-100 transition hover:bg-green-800
    dark:bg-green-900/40 dark:text-yellow-500
    dark:hover:bg-green-700"
  >
    Read Notice
    <ArrowRight size={16} />
  </button>
</div>




            </div>
          </div>
        ) : (
          <EmptyNotices />
        )}
      </section>

      {/* ==========================================
          RECENT UPDATES
      ========================================== */}

      <section className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-950 dark:text-white">
              RECENT UPDATES
            </h2>

            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Latest notices from the university
            </p>
          </div>

          <button
            onClick={() => navigate("/notices")}
            className="flex items-center gap-1 text-sm font-semibold
            text-green-700 transition hover:text-green-700
            dark:text-yellow-500"
          >
            View all
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="space-y-4">
          {feedNotices.length > 0 ? (
            feedNotices.map((notice) => (
              <div
                key={notice.notice_id}
                className="group cursor-pointer rounded-2xl
                border border-gray-100 bg-white p-5 shadow-sm
                transition-all hover:-translate-y-0.5 hover:shadow-md
                dark:border-gray-800 dark:bg-gray-900"
                onClick={() => navigate(`/notices/${notice.notice_id}`)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span
                        className="text-xs font-medium text-gray-700
                        dark:text-gray-500"
                      >
                        {formatNoticeDate(notice.created_at)}
                      </span>
                    </div>

                    <h3
                      className="mb-2 truncate text-base font-bold
                      text-gray-950 transition dark:text-white"
                    >
                      {notice.title}
                    </h3>

                    <p
                      className="line-clamp-2 text-sm font-medium
                      leading-6 text-gray-500 dark:text-gray-400"
                    >
                      {notice.content}
                    </p>

                    {Number(notice.attachment_count) > 0 && (
                      <div className="mt-10 flex items-center gap-1.5 text-xsfont-semibold text-gray-500 dark:text-gray-400">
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
                    className="mt-1 shrink-0 text-green-700
                    transition group-hover:translate-x-1
                    dark:text-yellow-500"
                  />
                </div>
              </div>
            ))
          ) : (
            <EmptyNotices />
          )}
        </div>
      </section>
    </DashboardLayout>
  );
};
