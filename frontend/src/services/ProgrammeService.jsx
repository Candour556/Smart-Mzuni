import api from "./api";

// ==========================================
// GET ALL PROGRAMMES
// ==========================================

export const getAllProgrammes = async () => {
    const response = await api.get("/programmes");

    return response.data;
};


// ==========================================
// CREATE PROGRAMME
// (Administrator only)
// ==========================================

export const createProgramme = async (programmeName, facultyId) => {
    const response = await api.post("/programmes", {
        programme_name: programmeName,
        faculty_id: facultyId,
    });

    return response.data;
};


// ==========================================
// UPDATE PROGRAMME
// (Administrator only)
// ==========================================

export const updateProgramme = async (programmeId, programmeName, facultyId) => {
    const response = await api.put(`/programmes/${programmeId}`, {
        programme_name: programmeName,
        faculty_id: facultyId,
    });

    return response.data;
};


// ==========================================
// DELETE PROGRAMME
// (Administrator only)
// ==========================================

export const deleteProgramme = async (programmeId) => {
    const response = await api.delete(`/programmes/${programmeId}`);

    return response.data;
};