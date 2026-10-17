import { Navigate, Outlet } from "react-router-dom";

export const StudentEntryRoute = () => {

    const savedProfile = localStorage.getItem(
        "smart_mzuni_academic_profile"
    );

    let academicProfile = null;

    try {
        academicProfile = savedProfile
            ? JSON.parse(savedProfile)
            : null;
    } catch {
        academicProfile = null;
    }

    const profileComplete =
        academicProfile?.completed === true;

    if (!profileComplete) {
        return (
            <Navigate
                to="/student/academic-setup"
                replace
            />
        );
    }

    return <Outlet />;
};