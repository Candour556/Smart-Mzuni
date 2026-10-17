import api from "./api";

// ==========================================
// GET ALL ROLES
// ==========================================

export const getRoles = async () => {
    const response = await api.get("/roles");

    return response.data;
};