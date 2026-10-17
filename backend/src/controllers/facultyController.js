import {
    getAllFaculties,
    getFacultyById,
    createFaculty,
    updateFaculty,
    deleteFaculty
} from "../models/facultyModel.js";
import { logInfo, logError } from "../utils/logger.js";

export async function getFaculties(req, res) {
    try {
        const faculties = await getAllFaculties();

        res.json({
            success: true,
            data: faculties
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

export async function getFaculty(req, res) {
    try {
        const { id } = req.params;

        const faculty = await getFacultyById(id);

        if (!faculty) {
            return res.status(404).json({
                success: false,
                message: "Faculty not found."
            });
        }

        res.json({
            success: true,
            data: faculty
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

export async function addFaculty(req, res) {
    try {
        const { faculty_name } = req.body;

        if (!faculty_name) {
            return res.status(400).json({
                success: false,
                message: "Faculty name is required."
            });
        }

        const result = await createFaculty(faculty_name);
        logInfo("Faculty created", { faculty_name, faculty_id: result.lastID });

        res.status(201).json({
            success: true,
            message: "Faculty created successfully.",
            faculty_id: result.lastID
        });
    } catch (error) {
        logError("Error creating faculty", { faculty_name }, error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

export async function editFaculty(req, res) {
    try {

        const { id } = req.params;
        const { faculty_name } = req.body;

        if (!faculty_name) {
            return res.status(400).json({
                success: false,
                message: "Faculty name is required."
            });
        }

        const result = await updateFaculty(id, faculty_name);

        if (result.changes === 0) {
            logInfo("Faculty not found for update", { faculty_id: id });
            return res.status(404).json({
                success: false,
                message: "Faculty not found."
            });
        }

        logInfo("Faculty updated", { faculty_id: id, faculty_name });
        res.json({
            success: true,
            message: "Faculty updated successfully."
        });

    } catch (error) {
        logError("Error updating faculty", { faculty_id: id }, error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });

    }
}

export async function removeFaculty(req, res) {
    const { id } = req.params;

    try {
        const result = await deleteFaculty(id);

        if (result.changes === 0) {
            logInfo("Faculty not found for delete", {
                faculty_id: id
            });

            return res.status(404).json({
                success: false,
                message: "Faculty not found."
            });
        }

        logInfo("Faculty deleted", {
            faculty_id: id
        });

        return res.json({
            success: true,
            message: "Faculty deleted successfully."
        });

    } catch (error) {
        logError(
            "Error deleting faculty",
            {
                faculty_id: id,
                error_code: error.code
            },
            error.message
        );

        if (error.code === "SQLITE_CONSTRAINT") {
            return res.status(409).json({
                success: false,
                message:
                    "This faculty cannot be deleted because it still has programmes assigned to it. Delete or move those programmes first."
            });
        }

        return res.status(500).json({
            success: false,
            message: "An unexpected error occurred while deleting the faculty."
        });
    }
}

