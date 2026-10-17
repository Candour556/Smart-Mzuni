import {
    getAllProgrammes,
    getProgrammeById,
    createProgramme,
    updateProgramme,
    deleteProgramme
} from "../models/programmeModel.js";
import { logInfo, logError } from "../utils/logger.js";

export async function getProgrammes(req, res) {
    try {

        const programmes = await getAllProgrammes();

        res.json({
            success: true,
            data: programmes
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
}

export async function getProgramme(req, res) {
    try {

        const { id } = req.params;

        const programme = await getProgrammeById(id);

        if (!programme) {
            return res.status(404).json({
                success: false,
                message: "Programme not found."
            });
        }

        res.json({
            success: true,
            data: programme
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
}

export async function addProgramme(req, res) {
    try {

        const { programme_name, faculty_id } = req.body;

        if (!programme_name || !faculty_id) {
            return res.status(400).json({
                success: false,
                message: "Programme name and Faculty ID are required." 
            });
        }

        const result = await createProgramme(programme_name, faculty_id);
        logInfo("Programme created", { programme_name, faculty_id, programme_id: result.lastID });

        res.status(201).json({
            success: true,
            message: "Programme created successfully.",
            programme_id: result.lastID
        });

    } catch (error) {
        logError("Error creating programme", { programme_name, faculty_id }, error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });

    }
}

export async function editProgramme(req, res) {
    try {

        const { id } = req.params;
        const { programme_name, faculty_id } = req.body;

        if (!programme_name || !faculty_id) {
            return res.status(400).json({
                success: false,
                message: "Programme name and Faculty ID are required."
            });
        }

        const result = await updateProgramme(
            id,
            programme_name,
            faculty_id
        );

        if (result.changes === 0) {
            logInfo("Programme not found for update", { programme_id: id });
            return res.status(404).json({
                success: false,
                message: "Programme not found."
            });
        }

        logInfo("Programme updated", { programme_id: id, programme_name, faculty_id });
        res.json({
            success: true,
            message: "Programme updated successfully."
        });

    } catch (error) {
        logError("Error updating programme", { programme_id: id }, error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });

    }
}

export async function removeProgramme(req, res) {
    const { id } = req.params;

    try {
        const result = await deleteProgramme(id);

        if (result.changes === 0) {
            logInfo("Programme not found for delete", {
                programme_id: id
            });

            return res.status(404).json({
                success: false,
                message: "Programme not found."
            });
        }

        logInfo("Programme deleted", {
            programme_id: id
        });

        return res.json({
            success: true,
            message: "Programme deleted successfully."
        });

    } catch (error) {
        logError(
            "Error deleting programme",
            {
                programme_id: id,
                error_code: error.code
            },
            error.message
        );

        if (error.code === "SQLITE_CONSTRAINT") {
            return res.status(409).json({
                success: false,
                message:
                    "This programme cannot be deleted because it is still being used by other records. Remove those records first."
            });
        }

        return res.status(500).json({
            success: false,
            message:
                "An unexpected error occurred while deleting the programme."
        });
    }
}

