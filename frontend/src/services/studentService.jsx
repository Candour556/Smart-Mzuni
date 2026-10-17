import api from "./api";

// ==========================================
// GET ALL STUDENTS
// (used for admin stats/overview)
// ==========================================

export const getAllStudents = async () => {
    const response = await api.get("/students");

    return response.data;
};


// ==========================================
// UPDATE A STUDENT'S ACADEMIC RECORD
// (Administrator only — by student_id, not "me")
// ==========================================

export const updateStudentRecord = async (studentId, programmeId, yearOfStudy) => {
    const response = await api.put(`/students/${studentId}`, {
        programme_id: programmeId,
        year_of_study: yearOfStudy,
    });

    return response.data;
};


// ==========================================
// DELETE A STUDENT'S ACADEMIC RECORD
// (Administrator only — removes the Students
// row only; the account/login is untouched)
// ==========================================

export const deleteStudentRecord = async (studentId) => {
    const response = await api.delete(`/students/${studentId}`);

    return response.data;
};


// ==========================================
// REASSIGN STUDENT PROGRAMME / YEAR
// (Administrator only — auto re-matches class)
// ==========================================

export const adminUpdateStudent = async (studentId, programmeId, yearOfStudy) => {
    const response = await api.put(`/students/${studentId}`, {
        programme_id: programmeId,
        year_of_study: yearOfStudy,
    });

    return response.data;
};


// ==========================================
// DELETE STUDENT ACADEMIC RECORD
// (Administrator only — removes the Students row
// only; the account itself is untouched)
// ==========================================

export const adminDeleteStudent = async (studentId) => {
    const response = await api.delete(`/students/${studentId}`);

    return response.data;
};

// ==========================================
// GET CURRENT STUDENT PROFILE
// ==========================================

export const getMyStudentProfile = async () => {
    const response = await api.get("/students/me/profile");

    return response.data;
};


// ==========================================
// COMPLETE ACADEMIC PROFILE
// ==========================================

export const createMyStudentProfile = async (
    programmeId,
    yearOfStudy
) => {
    const response = await api.post("/students/me/profile", {
        programme_id: programmeId,
        year_of_study: yearOfStudy,
    });

    return response.data;
};


// ==========================================
// UPDATE ACADEMIC PROFILE
// ==========================================

export const updateMyStudentProfile = async (
    programmeId,
    yearOfStudy
) => {
    const response = await api.put("/students/me/profile", {
        programme_id: programmeId,
        year_of_study: yearOfStudy,
    });

    return response.data;
};


// ==========================================
// GET MY CLASS
// ==========================================

export const getMyClass = async () => {
    const response = await api.get("/students/me/class");

    return response.data;
};


// ==========================================
// GET MY PROGRAMME
// ==========================================

export const getMyProgramme = async () => {
    const response = await api.get("/students/me/programme");

    return response.data;
};

// ==========================================
// GET ALL PROGRAMMES
// ==========================================

export const getProgrammes = async () => {
    const response = await api.get("/programmes");

    return response.data;
};


// ==========================================
// GET ALL FACULTIES
// ==========================================

export const getFaculties = async () => {
    const response = await api.get("/faculties");

    return response.data;
};