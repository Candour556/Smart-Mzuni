import { useEffect, useState } from "react";
import {
  User,
  Mail,
  BadgeCheck,
  ShieldCheck,
  GraduationCap,
  School,
  Layers,
  CalendarClock,
  Clock,
  AlertCircle,
  Pencil,
  X,
  Check,
} from "lucide-react";
import {
  getMyStudentProfile,
  createMyStudentProfile,
  updateMyStudentProfile,
  getProgrammes,
  getFaculties,
} from "../../services/studentService";
import { useAuth } from "../../context/AuthContext";
import { DashboardLayout } from "../../layouts/DashboardLayout";

const formatDateTime = (date) => {
  if (!date) {
    return "—";
  }
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }
  return parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 py-3">
    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-yellow-500">
      <Icon size={17} />
    </div>
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-500">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold text-gray-950 dark:text-white">
        {value || "—"}
      </p>
    </div>
  </div>
);

export const Profile = () => {
  const { user } = useAuth();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileMissing, setProfileMissing] = useState(false);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(false);
  const [programmes, setProgrammes] = useState([]);
  const [loadingProgrammes, setLoadingProgrammes] = useState(false);
  const [programmeId, setProgrammeId] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [faculties, setFaculties] = useState([]);
  const [loadingFaculties, setLoadingFaculties] = useState(false);
  const [facultyId, setFacultyId] = useState("");

  const registrationNumber = user?.registration_number || "";
  const roleName = user?.role_name || "Student";
  const initials = registrationNumber.substring(0, 1).toUpperCase();
  const institutionalEmail = registrationNumber
    ? `${registrationNumber.toLowerCase()}@my.mzuni.ac`
    : "—";

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");
      setProfileMissing(false);

      const result = await getMyStudentProfile();

      if (result?.success) {
        setStudent(result.data);
      }
    } catch (err) {
      if (err?.response?.status === 404) {
        setProfileMissing(true);
      } else {
        console.error("Failed to load profile:", err);
        setError(
          err?.response?.data?.message || "Unable to connect to the server.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProgrammes = async () => {
    try {
      setLoadingProgrammes(true);
      const result = await getProgrammes();

      if (result?.success) {
        setProgrammes(result.data || []);
      }
    } catch (err) {
      console.error("Failed to load programmes:", err);
    } finally {
      setLoadingProgrammes(false);
    }
  };

  const loadFaculties = async () => {
    try {
      setLoadingFaculties(true);
      const result = await getFaculties();

      if (result?.success) {
        setFaculties(result.data || []);
      }
    } catch (err) {
      console.error("Failed to load faculties:", err);
    } finally {
      setLoadingFaculties(false);
    }
  };

  // Load each list independently, only if it is still empty
  const ensureLookupsLoaded = () => {
    if (programmes.length === 0 && !loadingProgrammes) {
      loadProgrammes();
    }
    if (faculties.length === 0 && !loadingFaculties) {
      loadFaculties();
    }
  };

  const startEditing = () => {
    setSaveError("");
    setProgrammeId(student?.programme_id || "");
    setFacultyId(student?.faculty_id || "");
    setYearOfStudy(student?.year_of_study || "");
    setEditing(true);
    ensureLookupsLoaded();
  };

  const startCompleting = () => {
    setSaveError("");
    setProgrammeId("");
    setFacultyId("");
    setYearOfStudy("");
    setEditing(true);
    ensureLookupsLoaded();
  };

  const cancelEditing = () => {
    setEditing(false);
    setSaveError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!programmeId || !facultyId || !yearOfStudy) {
      setSaveError("Please select a programme, faculty and year of study.");
      return;
    }

    setSaving(true);
    setSaveError("");

    try {
     const result = profileMissing
  ? await createMyStudentProfile(
      Number(programmeId),
      Number(yearOfStudy)
    )
  : await updateMyStudentProfile(
      Number(programmeId),
      Number(yearOfStudy)
    );

      if (result?.success) {
        setStudent(result.data);
        setProfileMissing(false);
        setEditing(false);
      } else {
        setSaveError(result?.message || "Unable to save your profile.");
      }
    } catch (err) {
      console.error("Failed to save profile:", err);
      setSaveError(
        err?.response?.data?.message || "Unable to connect to the server.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      activeLabel="Profile"
      pageTitle="MY PROFILE"
      pageSubtitle="Your account and academic information."
    >
      <div className="mt-36">
        <section className="mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
          <div className="flex flex-col items-center gap-4 bg-green-700 p-8 text-center dark:bg-green-900/40 sm:flex-row sm:text-left">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white/20 text-2xl font-bold text-white dark:bg-black/20 dark:text-yellow-500">
              {initials}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">
                {registrationNumber}
              </h2>
              <p className="mt-1 text-sm font-medium text-green-100 dark:text-gray-300">
                {roleName}
              </p>
            </div>
          </div>
        </section>

        <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
          <h3 className="mb-1 text-lg font-bold text-gray-950 dark:text-white">
            Account Information
          </h3>
          <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
            Details tied to your Smart Mzuni login.
          </p>

          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            <InfoRow
              icon={User}
              label="Registration Number"
              value={registrationNumber}
            />
            <InfoRow
              icon={Mail}
              label="Institutional Email"
              value={institutionalEmail}
            />
            <InfoRow icon={ShieldCheck} label="Role" value={roleName} />
        
          </div>
        </section>

        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-green-600 dark:border-gray-700 dark:border-t-green-500" />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Loading academic profile...
            </p>
          </div>
        ) : error ? (
          <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/30">
            <AlertCircle size={22} className="shrink-0 text-red-500" />
            <div>
              <h3 className="font-semibold text-red-800 dark:text-red-300">
                Unable to load academic profile
              </h3>
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            </div>
          </div>
        ) : (
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-950 dark:text-white">
                  Academic Information
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {profileMissing
                    ? "Complete this to receive notices for your programme."
                    : "Your programme and study details."}
                </p>
              </div>

              {!editing && !profileMissing && (
                <button
                  onClick={startEditing}
                  className="flex shrink-0 items-center gap-2 rounded-xl bg-green-700 px-4 py-2 text-sm font-semibold
                                    text-gray-100 transition hover:bg-green-800 dark:bg-green-900/40 dark:text-yellow-500 dark:hover:bg-green-700"
                >
                  <Pencil size={15} />
                  Edit
                </button>
              )}
            </div>

            {!editing && profileMissing && (
              <button
                onClick={startCompleting}
                className="mt-4 flex items-center gap-2 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold
                                text-gray-100 transition hover:bg-green-800 dark:bg-green-900/40 dark:text-yellow-500 dark:hover:bg-green-700"
              >
                <GraduationCap size={16} />
                Complete Profile
              </button>
            )}

            {editing ? (
              <form onSubmit={handleSave} className="mt-4 space-y-4">
                {saveError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800/20 dark:bg-red-950/40 dark:text-gray-400">
                    {saveError}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-500">
                    Faculty
                  </label>
                  <select
                    value={facultyId}
                    onChange={(e) => {
                      setFacultyId(e.target.value);
                      setProgrammeId("");
                    }}
                    disabled={loadingFaculties}
                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-900
                                        outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                                        dark:border-white/10 dark:bg-gray-950 dark:text-gray-300 dark:focus:border-gray-600 dark:focus:ring-gray-500"
                    required
                  >
                    <option value="">
                      {loadingFaculties
                        ? "Loading faculties..."
                        : "Select your faculty"}
                    </option>
                    {faculties.map((faculty) => (
                      <option
                        key={faculty.faculty_id}
                        value={faculty.faculty_id}
                      >
                        {faculty.faculty_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-500">
                    Programme
                  </label>
                  <select
                    value={programmeId}
                    onChange={(e) => setProgrammeId(e.target.value)}
                    disabled={loadingProgrammes || !facultyId}
                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-900  outline-none transition focus:border-green-600 focus:ring-1
                     focus:ring-green-600/20 dark:border-white/10 dark:bg-gray-950 dark:text-gray-300 dark:focus:border-gray-600 dark:focus:ring-gray-500"
                  >
                    <option value="">
                      {!facultyId
                        ? "Select faculty first"
                        : loadingProgrammes
                          ? "Loading programmes..."
                          : "Select your programme"}
                    </option>

                    {programmes
                      .filter(
                        (programme) =>
                          String(programme.faculty_id) === String(facultyId),
                      )
                      .map((programme) => (
                        <option
                          key={programme.programme_id}
                          value={programme.programme_id}
                        >
                          {programme.programme_name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-500">
                    Year of Study
                  </label>
                  <select
                    value={yearOfStudy}
                    onChange={(e) => setYearOfStudy(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-900
                                        outline-none transition focus:border-green-600 focus:ring-1 focus:ring-green-600/20
                                        dark:border-white/10 dark:bg-gray-950 dark:text-gray-300 dark:focus:border-gray-600 dark:focus:ring-gray-500"
                    required
                  >
                    <option value="">Select year</option>
                    {[1, 2, 3, 4, 5].map((year) => (
                      <option key={year} value={year}>
                        Year {year}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-xl bg-green-800 px-5 py-2.5 text-sm font-bold text-gray-200
                                        transition hover:bg-green-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Check size={16} />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                  {!profileMissing && (
                    <button
                      type="button"
                      onClick={cancelEditing}
                      disabled={saving}
                      className="flex items-center gap-2 rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-semibold
                                            text-gray-700 transition hover:bg-gray-50 dark:border-white/10 dark:text-gray-400 dark:hover:bg-gray-800"
                    >
                      <X size={16} />
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            ) : student ? (
              <div className="mt-2 divide-y divide-gray-100 dark:divide-gray-800">
                <InfoRow
                  icon={GraduationCap}
                  label="Programme"
                  value={student.programme_name}
                />
                <InfoRow
                  icon={School}
                  label="Faculty"
                  value={student.faculty_name}
                />
                <InfoRow
                  icon={Layers}
                  label="Year of Study"
                  value={
                    student.year_of_study
                      ? `Year ${student.year_of_study}`
                      : "—"
                  }
                />
              </div>
            ) : null}
          </section>
        )}
      </div>
    </DashboardLayout>
  );
};
