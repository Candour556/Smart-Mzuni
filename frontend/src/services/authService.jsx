import api from "./api";

export const loginUser = async (
    registrationNumber,
    password
) => {
    const response = await api.post("/auth/login", {
        registration_number: registrationNumber,
        password,
    });

    return response.data;
};

export const registerUser = async (
    registrationNumber,
    password
) => {
    const response = await api.post("/auth/register", {
        registration_number: registrationNumber,
        password,
    });

    return response.data;
};

export const verifyEmail = async (token) => {
    const response = await api.get("/auth/verify-email", {
        params: { token },
    });

    return response.data;
};

export const resendVerification = async (registrationNumber) => {
    const response = await api.post("/auth/resend-verification", {
        registration_number: registrationNumber,
    });

    return response.data;
};

export const forgotPassword = async (registrationNumber) => {
    const response = await api.post("/auth/forgot-password", {
        registration_number: registrationNumber,
    });

    return response.data;
};

export const resetPassword = async (token, password) => {
    const response = await api.post("/auth/reset-password", {
        token,
        password,
    });

    return response.data;
};


