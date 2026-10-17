
import {
    getAllNotices,
    getNoticeById,
    getNoticeAttachmentById,
    createNotice,
    updateNotice,
    deleteNotice,
    toggleNoticePin
} from "../models/noticeModel.js";


import { logInfo, logError } from "../utils/logger.js";

import { getDatabase } from "../database/connection.js";


// ==========================================
// HELPER
// GET ACTIVE LEADERSHIP FOR LOGGED-IN USER
// ==========================================

async function getStudentLeadership(userId) {
    const db = await getDatabase();

    try {
        return await db.all(`
            SELECT
                sl.leadership_id,
                sl.student_id,
                sl.position_id,
                lp.position_name,
                sl.class_id,

                c.class_name

            FROM StudentLeadership sl

            INNER JOIN LeadershipPositions lp
                ON sl.position_id = lp.position_id

            LEFT JOIN Classes c
                ON sl.class_id = c.class_id

            INNER JOIN Students s
                ON sl.student_id = s.student_id

            WHERE s.user_id = ?

            AND sl.is_active = 1;
        `, userId);

    } finally {
        await db.close();
    }
}



export async function getNotices(req, res) {
    try {
        const notices = await getAllNotices(
            req.user.user_id,
            req.user.role_name
        );

        res.json({
            success: true,
            data: notices
        });

    } catch (error) {
        console.error("GET /notices ERROR:", error);

        logError(
            "Error fetching notices",
            {
                user_id: req.user?.user_id,
                role_name: req.user?.role_name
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
// GET NOTICE BY ID
// ==========================================

export async function getNotice(req, res) {
    try {

        const { id } = req.params;

        const notice = await getNoticeById(
            id,
            req.user.user_id,
            req.user.role_name
        );

        if (!notice) {
            return res.status(404).json({
                success: false,
                message: "Notice not found."
            });
        }

        res.json({
            success: true,
            data: notice
        });

    } 
    catch (error) {
    console.error("GET /notices ERROR:", error);

    logError("Error fetching notices", {}, error.message);

    return res.status(500).json({
        success: false,
        message: error.message
    });
}
}
// ==========================================
// DOWNLOAD NOTICE ATTACHMENT
// ==========================================

export async function downloadNoticeAttachment(req, res) {
    try {
        const { attachmentId } = req.params;

        const attachment = await getNoticeAttachmentById(
            attachmentId,
            req.user.user_id,
            req.user.role_name
        );

        // ==========================================
        // ATTACHMENT NOT FOUND OR NOT ACCESSIBLE
        // ==========================================

        if (!attachment) {
            return res.status(404).json({
                success: false,
                message: "Attachment not found."
            });
        }

        // ==========================================
        // SEND FILE
        // ==========================================

        res.download(
            attachment.file_path,
            attachment.original_name,
            (error) => {
                if (error) {
                    logError(
                        "Error downloading notice attachment",
                        {
                            attachment_id: attachmentId,
                            notice_id: attachment.notice_id,
                            user_id: req.user?.user_id
                        },
                        error.message
                    );

                    // Headers may already have been sent.
                    if (!res.headersSent) {
                        res.status(500).json({
                            success: false,
                            message: "Unable to download attachment."
                        });
                    }
                }
            }
        );

    } catch (error) {
        logError(
            "Error downloading notice attachment",
            {
                attachment_id: req.params.attachmentId,
                user_id: req.user?.user_id
            },
            error.message
        );

        res.status(500).json({
            success: false,
            message: "Unable to download attachment."
        });
    }
}



// ==========================================
// CREATE NOTICE
// ==========================================

export async function addNotice(req, res) {
    try {

        const {
            title,
            content,
            target_type,
            faculty_id,
            programme_id,
            class_id,
            is_published,
            is_pinned,
            expires_at
        } = req.body;


        // ==========================================
        // BASIC VALIDATION
        // ==========================================

        if (!title || !content || !target_type) {
            return res.status(400).json({
                success: false,
                message: "Title, content and target type are required."
            });
        }


        // ==========================================
        // VALID TARGET TYPES
        // ==========================================

        if (
            !["ALL", "FACULTY", "PROGRAMME", "CLASS"]
                .includes(target_type)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid target type."
            });
        }


        // ==========================================
        // FACULTY VALIDATION
        // ==========================================

        if (target_type === "FACULTY" && !faculty_id) {
            return res.status(400).json({
                success: false,
                message: "Faculty ID is required for a faculty notice."
            });
        }


        // ==========================================
        // PROGRAMME VALIDATION
        // ==========================================

        if (target_type === "PROGRAMME" && !programme_id) {
            return res.status(400).json({
                success: false,
                message: "Programme ID is required for a programme notice."
            });
        }


        // ==========================================
        // CLASS VALIDATION
        // ==========================================

        if (target_type === "CLASS" && !class_id) {
            return res.status(400).json({
                success: false,
                message: "Class ID is required for a class notice."
            });
        }


        // ==========================================
        // ALL NOTICE VALIDATION
        // ==========================================

        if (
            target_type === "ALL" &&
            (faculty_id || programme_id || class_id)
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "ALL notices cannot have faculty, programme or class IDs."
            });
        }


        // ==========================================
        // FACULTY NOTICE CANNOT HAVE OTHER TARGET IDs
        // ==========================================

        if (
            target_type === "FACULTY" &&
            (programme_id || class_id)
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Faculty notices cannot have programme or class IDs."
            });
        }


        // ==========================================
        // PROGRAMME NOTICE CANNOT HAVE OTHER TARGET IDs
        // ==========================================

        if (
            target_type === "PROGRAMME" &&
            (faculty_id || class_id)
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Programme notices cannot have faculty or class IDs."
            });
        }


        // ==========================================
        // CLASS NOTICE CANNOT HAVE OTHER TARGET IDs
        // ==========================================

        if (
            target_type === "CLASS" &&
            (faculty_id || programme_id)
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Class notices cannot have faculty or programme IDs."
            });
        }


        // ==========================================
        // LOGGED-IN USER
        // ==========================================

        const postedBy = req.user.user_id;

        const roleName = req.user.role_name;


        // ==========================================
        // ADMINISTRATOR
        //
        // Administrator can create any type of notice.
        // ==========================================

        if (roleName === "Administrator") {

            const result = await createNotice(
                title,
                content,
                postedBy,
                target_type,
                faculty_id || null,
                programme_id || null,
                class_id || null,
                is_published === undefined ? 1 : is_published,
                is_pinned === undefined ? 0 : is_pinned,
                expires_at || null
            );
            logInfo("Notice created by Administrator", { title, target_type, notice_id: result.lastID, posted_by: postedBy });

            return res.status(201).json({
                success: true,
                message: "Notice created successfully.",
                notice_id: result.lastID
            });
        }


        // ==========================================
        // SRC MEMBER
        //
        // SRC can create general/faculty/programme
        // notices.
        //
        // CLASS notices are NOT handled here.
        // ==========================================

        if (roleName === "SRC Member") {

            if (target_type === "CLASS") {
                return res.status(403).json({
                    success: false,
                    message:
                        "SRC members cannot create class-specific notices."
                });
            }

            const result = await createNotice(
                title,
                content,
                postedBy,
                target_type,
                faculty_id || null,
                programme_id || null,
                null,
                is_published === undefined ? 1 : is_published,
                is_pinned === undefined ? 0 : is_pinned,
                expires_at || null
            );
            logInfo("Notice created by SRC Member", { title, target_type, notice_id: result.lastID, posted_by: postedBy });

            return res.status(201).json({
                success: true,
                message: "Notice created successfully.",
                notice_id: result.lastID
            });
        }


        // ==========================================
        // CLASS REPRESENTATIVE
        // ==========================================

        if (target_type !== "CLASS") {
            return res.status(403).json({
                success: false,
                message:
                    "Class representatives can only create class notices."
            });
        }


        // ==========================================
        // CHECK LEADERSHIP
        // ==========================================

        const leadership =
            await getStudentLeadership(postedBy);


        const classRep =
            leadership.find(
                position =>
                    position.position_name === "CLASS_REP" &&
                    position.class_id === Number(class_id)
            );


        // ==========================================
        // NOT A CLASS REP FOR THIS CLASS
        // ==========================================

        if (!classRep) {
            return res.status(403).json({
                success: false,
                message:
                    "You are not the class representative for this class."
            });
        }


        // ==========================================
        // CREATE CLASS NOTICE
        // ==========================================

        const result = await createNotice(
            title,
            content,
            postedBy,
            target_type,
            null,
            null,
            class_id,
            is_published === undefined ? 1 : is_published,
            is_pinned === undefined ? 0 : is_pinned,
            expires_at || null
        );
        logInfo("Notice created by Class Representative", { title, class_id, notice_id: result.lastID, posted_by: postedBy });

        res.status(201).json({
            success: true,
            message: "Class notice created successfully.",
            notice_id: result.lastID
        });


    } catch (error) {

        logError("Error creating notice", { title, target_type, posted_by: req.user?.user_id }, error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
}


// ==========================================
// UPDATE NOTICE
// ==========================================

export async function editNotice(req, res) {
    try {

        const { id } = req.params;

        const {
            title,
            content,
            target_type,
            faculty_id,
            programme_id,
            class_id,
            is_published,
            is_pinned,
            expires_at
        } = req.body;


        // ==========================================
        // BASIC VALIDATION
        // ==========================================

        if (!title || !content || !target_type) {
            return res.status(400).json({
                success: false,
                message:
                    "Title, content and target type are required."
            });
        }


        // ==========================================
        // VALID TARGET TYPE
        // ==========================================

        if (
            !["ALL", "FACULTY", "PROGRAMME", "CLASS"]
                .includes(target_type)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid target type."
            });
        }


        // ==========================================
        // TARGET VALIDATION
        // ==========================================

        if (target_type === "FACULTY" && !faculty_id) {
            return res.status(400).json({
                success: false,
                message:
                    "Faculty ID is required for a faculty notice."
            });
        }


        if (target_type === "PROGRAMME" && !programme_id) {
            return res.status(400).json({
                success: false,
                message:
                    "Programme ID is required for a programme notice."
            });
        }


        if (target_type === "CLASS" && !class_id) {
            return res.status(400).json({
                success: false,
                message:
                    "Class ID is required for a class notice."
            });
        }


        if (
            target_type === "ALL" &&
            (faculty_id || programme_id || class_id)
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "ALL notices cannot have targeting IDs."
            });
        }


        // ==========================================
        // ONLY ADMINISTRATOR CAN UPDATE FOR NOW
        // ==========================================

        if (req.user.role_name !== "Administrator") {
            return res.status(403).json({
                success: false,
                message:
                    "You do not have permission to update notices."
            });
        }


        // ==========================================
        // UPDATE
        // ==========================================

        const result = await updateNotice(
            id,
            title,
            content,
            target_type,
            faculty_id || null,
            programme_id || null,
            class_id || null,
            is_published === undefined ? 1 : is_published,
            is_pinned === undefined ? 0 : is_pinned,
            expires_at || null
        );


        if (result.changes === 0) {
            logInfo("Notice not found for update", { notice_id: id });
            return res.status(404).json({
                success: false,
                message: "Notice not found."
            });
        }

        logInfo("Notice updated", { notice_id: id, title, target_type });
        res.json({
            success: true,
            message: "Notice updated successfully."
        });


    } catch (error) {

        logError("Error updating notice", { notice_id: id }, error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
}

// ==========================================
// TOGGLE NOTICE PIN
// ==========================================

export async function togglePin(req, res) {
    try {
        const { id } = req.params;

        const result = await toggleNoticePin(id);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Notice not found."
            });
        }

        // Get the new pin state
        const notice = await getNoticeById(
            id,
            req.user.user_id,
            req.user.role_name
        );

        logInfo("Notice pin status changed", {
            notice_id: id,
            is_pinned: notice?.is_pinned,
            changed_by: req.user.user_id
        });

        return res.json({
            success: true,
            message: notice?.is_pinned
                ? "Notice pinned successfully."
                : "Notice unpinned successfully.",
            is_pinned: notice?.is_pinned
        });

    } catch (error) {

        logError(
            "Error toggling notice pin",
            {
                notice_id: req.params.id,
                user_id: req.user?.user_id
            },
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to change notice pin status."
        });
    }
}

// ==========================================
// DELETE NOTICE
// ==========================================

export async function removeNotice(req, res) {
    try {

        const { id } = req.params;

        const result = await deleteNotice(id);


        if (result.changes === 0) {
            logInfo("Notice not found for delete", { notice_id: id });
            return res.status(404).json({
                success: false,
                message: "Notice not found."
            });
        }

        logInfo("Notice deleted", { notice_id: id });
        res.json({
            success: true,
            message: "Notice deleted successfully."
        });


    } catch (error) {

        logError("Error deleting notice", { notice_id: req.params.id }, error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
}