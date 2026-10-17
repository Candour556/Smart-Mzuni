import api from "./api";

// ==========================================
// GET ALL FACULTIES
// ==========================================

export const getFaculties = async () => {
    const response = await api.get("/faculties");

    return response.data;
};


// ==========================================
// CREATE FACULTY
// (Administrator only)
// ==========================================

export const createFaculty = async (facultyName) => {
    const response = await api.post("/faculties", {
        faculty_name: facultyName,
    });

    return response.data;
};


// ==========================================
// UPDATE FACULTY
// (Administrator only)
// ==========================================

export const updateFaculty = async (facultyId, facultyName) => {
    const response = await api.put(`/faculties/${facultyId}`, {
        faculty_name: facultyName,
    });

    return response.data;
};


// ==========================================
// DELETE FACULTY
// (Administrator only)
// ==========================================

export const deleteFaculty = async (facultyId) => {
    const response = await api.delete(`/faculties/${facultyId}`);

    return response.data;
};