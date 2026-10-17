import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getHomeRouteForRole } from "../utils/RoleRoutes.js";

// Any role that isn't Administrator or SRC Member is treated as
// "Student". This matches getHomeRouteForRole (which sends unknown
// roles to /student) and prevents a redirect loop if a user ever
// has an unexpected role_name.
const resolveRole = (roleName) => {
    if (roleName === "Administrator" || roleName === "SRC Member") {
        return roleName;
    }

    return "Student";
};

export const RoleProtectedRoute = ({ allowedRoles }) => {
    const { user } = useAuth();

    if (!user || !allowedRoles.includes(resolveRole(user.role_name))) {
        return (
            <Navigate
                to={getHomeRouteForRole(user?.role_name)}
                replace
            />
        );
    }

    return <Outlet />;
};