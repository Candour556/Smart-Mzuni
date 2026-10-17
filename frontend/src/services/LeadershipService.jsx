import api from "./api";

// ==========================================
// GET LEADERSHIP POSITIONS
// ==========================================

export const getLeadershipPositions = async () => {
    const response = await api.get("/leadership/positions");

    return response.data;
};


// ==========================================
// GET ALL STUDENT LEADERS
// ==========================================

export const getStudentLeaders = async () => {
    const response = await api.get("/leadership");

    return response.data;
};


// ==========================================
// ASSIGN LEADERSHIP
// (Administrator only)
// ==========================================

export const createLeadership = async (studentId, positionId, classId) => {
    const response = await api.post("/leadership", {
        student_id: studentId,
        position_id: positionId,
        class_id: classId || null,
    });

    return response.data;
};


// ==========================================
// REMOVE LEADERSHIP
// (Administrator only)
// ==========================================

export const deleteLeadership = async (leadershipId) => {
    const response = await api.delete(`/leadership/${leadershipId}`);

    return response.data;
};