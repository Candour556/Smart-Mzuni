export const getHomeRouteForRole = (roleName) => {
    switch (roleName) {
        case "Administrator":
            return "/admin";
        case "SRC Member":
            return "/src";
        default:
            return "/student";
    }
};