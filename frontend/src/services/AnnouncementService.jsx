import api from "./api";

// NOTE: the backend mounts this router at /announcement-requests
// (see app.js — app.use("/announcement-requests", announcementRequestRoutes)),
// not /announcements. Every call below must use that base path.

// ==========================================
// CREATE ANNOUNCEMENT REQUEST
// ==========================================

export const createAnnouncementRequest = async (payload) => {
    const response = await api.post("/announcement-requests", payload);

    return response.data;
};


// ==========================================
// GET MY ANNOUNCEMENT REQUESTS
// ==========================================

export const getMyAnnouncementRequests = async () => {
    const response = await api.get("/announcement-requests/my");

    return response.data;
};


// ==========================================
// GET ALL ANNOUNCEMENT REQUESTS
// (Administrator + SRC Member only)
// ==========================================

export const getAllAnnouncementRequests = async () => {
    const response = await api.get("/announcement-requests");

    return response.data;
};


// ==========================================
// APPROVE ANNOUNCEMENT REQUEST
// ==========================================

export const approveAnnouncementRequest = async (requestId) => {
    const response = await api.post(`/announcement-requests/${requestId}/approve`);

    return response.data;
};


// ==========================================
// REJECT ANNOUNCEMENT REQUEST
// ==========================================

export const rejectAnnouncementRequest = async (requestId, rejectionReason) => {
    const response = await api.post(`/announcement-requests/${requestId}/reject`, {
        rejection_reason: rejectionReason,
    });

    return response.data;
};