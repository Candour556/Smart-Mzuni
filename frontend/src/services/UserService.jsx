import api from "./api";

// ==========================================
// GET ALL USERS
// (Administrator only)
// ==========================================

export const getAllUsers = async () => {
    const response = await api.get("/users");

    return response.data;
};


// ==========================================
// UPDATE USER
// (role_id / is_active — Administrator only)
// ==========================================

export const updateUser = async (
    userId,
    registrationNumber,
    roleId,
    isActive
) => {
    const response = await api.put(`/users/${userId}`, {
        registration_number: registrationNumber,
        role_id: roleId,
        is_active: isActive,
    });

    return response.data;
};