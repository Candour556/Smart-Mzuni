import {
    getAllStudents,
    getStudentById,
    getStudentByUserId,
    getStudentByRegistrationNumber,
    createStudent,
    updateStudent,
    deleteStudent,
    getClassmates,
    getStudentsByProgramme
} from "../models/studentModel.js";
import { getClassByProgrammeAndYear, getClassById, getClassesByProgramme } from "../models/classModel.js";
import { getProgrammeById } from "../models/programmeModel.js";
import { logInfo, logError } from "../utils/logger.js";


// ==========================================
// GET ALL STUDENTS
// ==========================================

export async function getStudents(req, res) {
    try {
        const students = await getAllStudents();

        res.json({
            success: true,
            data: students
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// ==========================================
// GET STUDENT BY ID
// ==========================================

export async function getStudent(req, res) {
    try {
        const { id } = req.params;

        const student = await getStudentById(id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        res.json({
            success: true,
            data: student
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// ==========================================
// GET STUDENT BY USER ID
// ==========================================

export async function getStudentUser(req, res) {
    try {
        const { userId } = req.params;

        const student = await getStudentByUserId(userId);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        res.json({
            success: true,
            data: student
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// ==========================================
// GET STUDENT BY REGISTRATION NUMBER
// ==========================================

export async function getStudentRegistration(req, res) {
    try {
        const { registrationNumber } = req.params;

        const student =
            await getStudentByRegistrationNumber(registrationNumber);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        res.json({
            success: true,
            data: student
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// ==========================================
// CREATE STUDENT
// ==========================================

export async function addStudent(req, res) {
    try {
        const {
            user_id,
            programme_id,
            year_of_study
        } = req.body;

        if (
            !user_id ||
            !programme_id ||
            !year_of_study
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "User ID, programme ID and year of study are required."
            });
        }

        // Check existing student profile
        const existingStudent =
            await getStudentByUserId(user_id);

        if (existingStudent) {
            return res.status(409).json({
                success: false,
                message:
                    "This user already has a student profile."
            });
        }

        // Auto-match a class based on programme + year, if one exists
        const matchedClass =
            await getClassByProgrammeAndYear(programme_id, year_of_study);

        const result = await createStudent(
            user_id,
            programme_id,
            year_of_study,
            matchedClass ? matchedClass.class_id : null
        );

        logInfo("Student created", {
            user_id,
            programme_id,
            year_of_study,
            class_id: matchedClass ? matchedClass.class_id : null,
            student_id: result.lastID
        });

        res.status(201).json({
            success: true,
            message: "Student created successfully.",
            student_id: result.lastID
        });

    } catch (error) {
        logError(
            "Error creating student",
            {
                user_id: req.body.user_id,
                programme_id: req.body.programme_id
            },
            error.message
        );

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// ==========================================
// UPDATE STUDENT
// ==========================================

export async function editStudent(req, res) {
    try {
        const { id } = req.params;

        const {
            programme_id,
            year_of_study
        } = req.body;

        if (
            !programme_id ||
            !year_of_study
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Programme ID and year of study are required."
            });
        }

        // Auto-match a class based on programme + year, if one exists
        const matchedClass =
            await getClassByProgrammeAndYear(programme_id, year_of_study);

        const result = await updateStudent(
            id,
            programme_id,
            year_of_study,
            matchedClass ? matchedClass.class_id : null
        );

        if (result.changes === 0) {
            logInfo(
                "Student not found for update",
                { student_id: id }
            );

            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        logInfo("Student updated", {
            student_id: id,
            programme_id,
            year_of_study,
            class_id: matchedClass ? matchedClass.class_id : null
        });

        res.json({
            success: true,
            message: "Student updated successfully."
        });

    } catch (error) {
        logError(
            "Error updating student",
            { student_id: req.params.id },
            error.message
        );

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// ==========================================
// DELETE STUDENT
// ==========================================

export async function removeStudent(req, res) {
    try {
        const { id } = req.params;

        const result = await deleteStudent(id);

        if (result.changes === 0) {
            logInfo("Student not found for delete", { student_id: id });
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        logInfo("Student deleted", { student_id: id });
        res.json({
            success: true,
            message: "Student deleted successfully."
        });

    } catch (error) {
        logError("Error deleting student", { student_id: req.params.id }, error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// ==========================================
// GET MY STUDENT PROFILE
// ==========================================

export async function getMyStudentProfile(req, res) {
    try {
        const userId = req.user.user_id;

        const student = await getStudentByUserId(userId);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student academic profile has not been completed."
            });
        }

        res.json({
            success: true,
            data: student
        });

    } catch (error) {
        logError(
            "Error getting current student profile",
            { user_id: req.user?.user_id },
            error.message
        );

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// ==========================================
// CREATE MY STUDENT PROFILE
// ==========================================

export async function createMyStudentProfile(req, res) {
    try {
        const userId = req.user.user_id;

        const {
            programme_id,
            year_of_study
        } = req.body;

        if (!programme_id || !year_of_study) {
            return res.status(400).json({
                success: false,
                message:
                    "Programme ID and year of study are required."
            });
        }

        // Check if the logged-in user already has a profile
        const existingStudent =
            await getStudentByUserId(userId);

        if (existingStudent) {
            return res.status(409).json({
                success: false,
                message:
                    "Your student academic profile has already been completed."
            });
        }

        // Auto-match a class based on programme + year, if one exists
        const matchedClass =
            await getClassByProgrammeAndYear(programme_id, year_of_study);

        const result = await createStudent(
            userId,
            programme_id,
            year_of_study,
            matchedClass ? matchedClass.class_id : null
        );

        logInfo("Student academic profile created", {
            user_id: userId,
            programme_id,
            year_of_study,
            class_id: matchedClass ? matchedClass.class_id : null,
            student_id: result.lastID
        });

        // Return the newly created profile
        const student =
            await getStudentByUserId(userId);

        res.status(201).json({
            success: true,
            message: "Academic profile completed successfully.",
            data: student
        });

    } catch (error) {
        logError(
            "Error creating student academic profile",
            {
                user_id: req.user?.user_id,
                programme_id: req.body?.programme_id
            },
            error.message
        );

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// ==========================================
// UPDATE MY STUDENT PROFILE
// ==========================================

export async function updateMyStudentProfile(req, res) {
    try {
        const userId = req.user.user_id;

        const {
            programme_id,
            year_of_study
        } = req.body;

        if (!programme_id || !year_of_study) {
            return res.status(400).json({
                success: false,
                message:
                    "Programme ID and year of study are required."
            });
        }

        // Must already have a profile to update
        const existingStudent =
            await getStudentByUserId(userId);

        if (!existingStudent) {
            return res.status(404).json({
                success: false,
                message:
                    "Academic profile not found. Please complete your profile first."
            });
        }

        // Auto-match a class based on programme + year, if one exists
        const matchedClass =
            await getClassByProgrammeAndYear(programme_id, year_of_study);

        await updateStudent(
            existingStudent.student_id,
            programme_id,
            year_of_study,
            matchedClass ? matchedClass.class_id : null
        );

        logInfo("Student academic profile updated", {
            user_id: userId,
            student_id: existingStudent.student_id,
            programme_id,
            year_of_study,
            class_id: matchedClass ? matchedClass.class_id : null
        });

        const student =
            await getStudentByUserId(userId);

        res.json({
            success: true,
            message: "Academic profile updated successfully.",
            data: student
        });

    } catch (error) {
        logError(
            "Error updating student academic profile",
            {
                user_id: req.user?.user_id,
                programme_id: req.body?.programme_id
            },
            error.message
        );

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// ==========================================
// GET MY PROGRAMME
// ==========================================

export async function getMyProgramme(req, res) {
    try {
        const userId = req.user.user_id;

        const student = await getStudentByUserId(userId);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student academic profile has not been completed."
            });
        }

        const programme = await getProgrammeById(student.programme_id);
        const classes = await getClassesByProgramme(student.programme_id);
        const students = await getStudentsByProgramme(student.programme_id);

        const yearBreakdown = {};

        students.forEach((s) => {
            yearBreakdown[s.year_of_study] =
                (yearBreakdown[s.year_of_study] || 0) + 1;
        });

        res.json({
            success: true,
            data: {
                programme,
                classes,
                totalStudents: students.length,
                yearBreakdown
            }
        });

    } catch (error) {
        logError(
            "Error getting current student's programme",
            { user_id: req.user?.user_id },
            error.message
        );

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

export async function getMyClass(req, res) {
    try {
        const userId = req.user.user_id;

        const student = await getStudentByUserId(userId);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student academic profile has not been completed."
            });
        }

        if (!student.class_id) {
            return res.json({
                success: true,
                data: {
                    assigned: false,
                    class: null,
                    classmates: []
                }
            });
        }

        const classDetails = await getClassById(student.class_id);
        const classmates = await getClassmates(student.class_id, userId);

        res.json({
            success: true,
            data: {
                assigned: true,
                class: classDetails,
                classmates
            }
        });

    } catch (error) {
        logError(
            "Error getting current student's class",
            { user_id: req.user?.user_id },
            error.message
        );

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}