import api from "./api";

// ==========================================
// GET ALL CLASSES
// ==========================================

export const getAllClasses = async () => {
    const response = await api.get("/classes");

    return response.data;
};


// ==========================================
// CREATE CLASS
// (Administrator only)
// ==========================================

export const createClass = async (className, programmeId, yearOfStudy) => {
    const response = await api.post("/classes", {
        class_name: className,
        programme_id: programmeId,
        year_of_study: yearOfStudy,
    });

    return response.data;
};


// ==========================================
// UPDATE CLASS
// (Administrator only)
// ==========================================

export const updateClass = async (classId, className, programmeId, yearOfStudy) => {
    const response = await api.put(`/classes/${classId}`, {
        class_name: className,
        programme_id: programmeId,
        year_of_study: yearOfStudy,
    });

    return response.data;
};


// ==========================================
// DELETE CLASS
// (Administrator only)
// ==========================================

export const deleteClass = async (classId) => {
    const response = await api.delete(`/classes/${classId}`);

    return response.data;
};