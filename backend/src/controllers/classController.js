import {
    getAllClasses,
    getClassById,
    getClassesByProgramme,
    createClass,
    updateClass,
    deleteClass
} from "../models/classModel.js";
import { logInfo, logError } from "../utils/logger.js";


// GET ALL CLASSES

export async function getClasses(req, res) {
    try {

        const classes = await getAllClasses();

        res.json({
            success: true,
            data: classes
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
}


// GET CLASS BY ID
export async function getClass(req, res) {
    try {

        const { id } = req.params;

        const classData = await getClassById(id);

        if (!classData) {
            return res.status(404).json({
                success: false,
                message: "Class not found."
            });
        }

        res.json({
            success: true,
            data: classData
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
}


// GET CLASSES BY PROGRAMME

export async function getProgrammeClasses(req, res) {
    try {

        const { programmeId } = req.params;

        const classes =
            await getClassesByProgramme(programmeId);

        res.json({
            success: true,
            data: classes
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
}


// CREATE CLASS

export async function addClass(req, res) {
    try {

        const {
            class_name,
            programme_id,
            year_of_study
        } = req.body;


    
        // VALIDATION
    

        if (
            !class_name ||
            !programme_id ||
            !year_of_study
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Class name, programme ID and year of study are required."
            });
        }


        if (year_of_study <= 0) {
            return res.status(400).json({
                success: false,
                message:
                    "Year of study must be greater than 0."
            });
        }


        const result = await createClass(
            class_name.trim(),
            programme_id,
            year_of_study
        );
        logInfo("Class created", { class_name, programme_id, year_of_study, class_id: result.lastID });

        res.status(201).json({
            success: true,
            message: "Class created successfully.",
            class_id: result.lastID
        });

    } catch (error) {

        // Handle duplicate class
        if (error.code === "SQLITE_CONSTRAINT") {
            logError("Class constraint violation", { class_name, programme_id }, error.message);
            return res.status(409).json({
                success: false,
                message:
                    "A class with these details already exists, or the programme does not exist."
            });
        }

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
}


// UPDATE CLASS

export async function editClass(req, res) {
    try {

        const { id } = req.params;

        const {
            class_name,
            programme_id,
            year_of_study
        } = req.body;


        if (
            !class_name ||
            !programme_id ||
            !year_of_study
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Class name, programme ID and year of study are required."
            });
        }


        if (year_of_study <= 0) {
            return res.status(400).json({
                success: false,
                message:
                    "Year of study must be greater than 0."
            });
        }


        const result = await updateClass(
            id,
            class_name.trim(),
            programme_id,
            year_of_study
        );


        if (result.changes === 0) {
            logInfo("Class not found for update", { class_id: id });
            return res.status(404).json({
                success: false,
                message: "Class not found."
            });
        }

        logInfo("Class updated", { class_id: id, class_name, programme_id, year_of_study });
        res.json({
            success: true,
            message: "Class updated successfully."
        });

    } catch (error) {

        if (error.code === "SQLITE_CONSTRAINT") {
            logError("Class constraint violation on update", { class_id: id }, error.message);
            return res.status(409).json({
                success: false,
                message:
                    "A class with these details already exists, or the programme does not exist."
            });
        }

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
}


// DELETE CLASS

export async function removeClass(req, res) {
    try {

        const { id } = req.params;

        const result = await deleteClass(id);


        if (result.changes === 0) {
            logInfo("Class not found for delete", { class_id: id });
            return res.status(404).json({
                success: false,
                message: "Class not found."
            });
        }

        logInfo("Class deleted", { class_id: id });
        res.json({
            success: true,
            message: "Class deleted successfully."
        });

    } catch (error) {

        if (error.code === "SQLITE_CONSTRAINT") {
            logError("Class constraint violation on delete", { class_id: req.params.id }, error.message);
            return res.status(409).json({
                success: false,
                message:
                    "This class cannot be deleted because students are assigned to it."
            });
        }
        logError("Error deleting class", { class_id: req.params.id }, error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });

    }
}