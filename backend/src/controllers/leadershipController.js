import {
    getAllLeadershipPositions,
    getAllStudentLeaders,
    getStudentLeadershipById,
    getLeadershipPositionById,
    getStudentForLeadership,
    createStudentLeadership,
    deleteStudentLeadership
} from "../models/leadershipModel.js";
import { logInfo, logError } from "../utils/logger.js";


// GET LEADERSHIP POSITIONS

export async function getLeadershipPositions(req, res) {
    try {
        const positions =
            await getAllLeadershipPositions();

        res.json({
            success: true,
            data: positions
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// GET ALL STUDENT LEADERS

export async function getStudentLeaders(req, res) {
    try {
        const leaders =
            await getAllStudentLeaders();

        res.json({
            success: true,
            data: leaders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// GET STUDENT LEADERSHIP BY ID

export async function getStudentLeader(req, res) {
    try {
        const { id } = req.params;

        const leader =
            await getStudentLeadershipById(id);

        if (!leader) {
            return res.status(404).json({
                success: false,
                message: "Leadership record not found."
            });
        }

        res.json({
            success: true,
            data: leader
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// CREATE STUDENT LEADERSHIP

export async function addStudentLeader(req, res) {
    const {
        student_id,
        position_id,
        class_id
    } = req.body;

    try {

    
        // VALIDATE REQUIRED FIELDS
    

        if (!student_id || !position_id) {
            return res.status(400).json({
                success: false,
                message:
                    "Student ID and position ID are required."
            });
        }


    
        // CHECK STUDENT EXISTS
    

        const student =
            await getStudentForLeadership(student_id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }


    
        // CHECK POSITION EXISTS
    

        const position =
            await getLeadershipPositionById(position_id);

        if (!position) {
            return res.status(404).json({
                success: false,
                message: "Leadership position not found."
            });
        }


    
        // CLASS REPRESENTATIVE
    

        if (position.position_name === "CLASS_REP") {

            if (!class_id) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Class ID is required for a Class Representative."
                });
            }


            // Student must already belong to this class
            if (student.class_id !== Number(class_id)) {
                return res.status(400).json({
                    success: false,
                    message:
                        "The student does not belong to the selected class."
                });
            }
        }


    
        // SRC
    

        if (position.position_name === "SRC") {

            if (class_id) {
                return res.status(400).json({
                    success: false,
                    message:
                        "SRC members should not be assigned to a specific class."
                });
            }
        }


    
        // CREATE LEADERSHIP
    

        const result =
            await createStudentLeadership(
                student_id,
                position_id,
                class_id || null
            );
        logInfo("Student leadership assigned", { student_id, position_id, class_id, leadership_id: result.lastID });

        res.status(201).json({
            success: true,
            message:
                "Student leadership assigned successfully.",
            leadership_id: result.lastID
        });

    } catch (error) {
        logError("Error assigning student leadership", { student_id, position_id }, error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// DELETE STUDENT LEADERSHIP

export async function removeStudentLeader(req, res) {
    const { id } = req.params;

    try {

        const result =
            await deleteStudentLeadership(id);

        if (result.changes === 0) {
            logInfo("Leadership record not found for delete", { leadership_id: id });
            return res.status(404).json({
                success: false,
                message:
                    "Leadership record not found."
            });
        }

        logInfo("Student leadership removed", { leadership_id: id });
        res.json({
            success: true,
            message:
                "Student leadership removed successfully."
        });

    } catch (error) {
        logError("Error removing student leadership", { leadership_id: id }, error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}