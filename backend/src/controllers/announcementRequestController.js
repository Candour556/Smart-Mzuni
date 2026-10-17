import {
  getAllAnnouncementRequests,
  getAnnouncementRequestById,
  getAnnouncementRequestsByUser,
  createAnnouncementRequest,
  createAnnouncementRequestAttachment,
  getAnnouncementRequestAttachments,
  createNoticeAttachmentFromRequest,
  updateAnnouncementRequestStatus,
} from "../models/announcementRequestModel.js";
import { createNotice } from "../models/noticeModel.js";
import { getActiveLeadershipForUser } from "../models/leadershipModel.js";
import { logInfo, logError } from "../utils/logger.js";

export async function getAnnouncementRequests(req, res) {
  try {
    const requests = await getAllAnnouncementRequests();
    res.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("Get announcement requests error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

export async function getAnnouncementRequest(req, res) {
  try {
    const { id } = req.params;
    const request = await getAnnouncementRequestById(id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Announcement request not found.",
      });
    }
    res.json({
      success: true,
      data: request,
    });
  } catch (error) {
    console.error("Get announcement request error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

export async function getMyAnnouncementRequests(req, res) {
  try {
    const requests = await getAnnouncementRequestsByUser(req.user.user_id);
    res.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("Get my announcement requests error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

export async function addAnnouncementRequest(req, res) {
  try {
    const { title, content, target_type, faculty_id, programme_id, class_id } =
      req.body;
    if (!title || !content || !target_type) {
      return res.status(400).json({
        success: false,
        message: "Title, content and target type are required.",
      });
    }
    if (!["ALL", "FACULTY", "PROGRAMME", "CLASS"].includes(target_type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid target type.",
      });
    }
    if (target_type === "FACULTY" && !faculty_id) {
      return res.status(400).json({
        success: false,
        message: "Faculty ID is required for a faculty request.",
      });
    }
    if (target_type === "PROGRAMME" && !programme_id) {
      return res.status(400).json({
        success: false,
        message: "Programme ID is required for a programme request.",
      });
    }
    if (target_type === "CLASS" && !class_id) {
      return res.status(400).json({
        success: false,
        message: "Class ID is required for a class request.",
      });
    }
    if (target_type === "ALL" && (faculty_id || programme_id || class_id)) {
      return res.status(400).json({
        success: false,
        message: "ALL requests cannot have targeting IDs.",
      });
    }
    if (target_type === "FACULTY" && (programme_id || class_id)) {
      return res.status(400).json({
        success: false,
        message: "Faculty requests cannot have programme or class IDs.",
      });
    }
    if (target_type === "PROGRAMME" && (faculty_id || class_id)) {
      return res.status(400).json({
        success: false,
        message: "Programme requests cannot have faculty or class IDs.",
      });
    }
    if (target_type === "CLASS" && (faculty_id || programme_id)) {
      return res.status(400).json({
        success: false,
        message: "Class requests cannot have faculty or programme IDs.",
      });
    }

    const roleName = req.user.role_name;
    const userId = req.user.user_id;

    if (roleName === "Administrator") {
    } else if (roleName === "SRC Member") {
      if (target_type === "CLASS") {
        return res.status(403).json({
          success: false,
          message:
            "SRC members cannot submit class-specific announcement requests.",
        });
      }
    } else {
      if (target_type !== "CLASS") {
        return res.status(403).json({
          success: false,
          message:
            "Only class representatives, SRC members, or administrators can submit this type of announcement request.",
        });
      }

      const leadership = await getActiveLeadershipForUser(userId);

      const classRep = leadership.find(
        (position) =>
          position.position_name === "CLASS_REP" &&
          position.class_id === Number(class_id),
      );

      if (!classRep) {
        return res.status(403).json({
          success: false,
          message: "You are not the class representative for this class.",
        });
      }
    }

    const result = await createAnnouncementRequest(
      req.user.user_id,
      title,
      content,
      target_type,
      faculty_id || null,
      programme_id || null,
      class_id || null,
    );
    // SAVE ATTACHMENT METADATA
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        await createAnnouncementRequestAttachment(
          result.lastID,
          file.originalname,
          file.filename,
          file.path,
          file.mimetype,
          file.size,
        );
      }
    }

    logInfo("Announcement request created", {
      user_id: req.user.user_id,
      title,
      target_type,
      request_id: result.lastID,
    });
    res.status(201).json({
      success: true,
      message: "Announcement request submitted successfully.",
      request_id: result.lastID,
    });
  } catch (error) {
    logError(
      "Error creating announcement request",
      { user_id: req.user?.user_id, title: req.body?.title },
      error.message,
    );
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

export async function approveAnnouncementRequest(req, res) {
  try {
    const { id } = req.params;
    const request = await getAnnouncementRequestById(id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Announcement request not found.",
      });
    }
    if (request.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: `This request has already been ${request.status.toLowerCase()}.`,
      });
    }
    const noticeResult = await createNotice(
      request.title,
      request.content,
      request.submitted_by,
      request.target_type,
      request.faculty_id || null,
      request.programme_id || null,
      request.class_id || null,
      1,
      0,
      null,
    );

    const noticeId = noticeResult.lastID;

    
    // COPY REQUEST ATTACHMENTS TO NOTICE
    const attachments = await getAnnouncementRequestAttachments(id);

    console.log(`📎 Attachments found for request ${id}:`, attachments);

    console.log(`📎 Number of attachments: ${attachments.length}`);

    for (const attachment of attachments) {
      console.log(
        `📎 Copying attachment "${attachment.original_name}" to notice ${noticeId}`,
      );

      await createNoticeAttachmentFromRequest(noticeId, attachment);
    }

    console.log(`📎 Finished copying attachments to notice ${noticeId}`);

    const result = await updateAnnouncementRequestStatus(
      id,
      "APPROVED",
      req.user.user_id,
      null,
      noticeId,
    );
    if (result.changes === 0) {
      logError("Notice created but announcement request could not be updated", {
        request_id: id,
        notice_id: noticeId,
        approved_by: req.user.user_id,
      });
      return res.status(500).json({
        success: false,
        message:
          "Notice was created, but the announcement request could not be updated.",
      });
    }
    logInfo("Announcement request approved and notice created", {
      request_id: id,
      notice_id: noticeId,
      approved_by: req.user.user_id,
    });

    res.json({
      success: true,
      message: "Announcement request approved successfully.",
      notice_id: noticeId,
    });
  } catch (error) {
    logError(
      "Error approving announcement request",
      {
        request_id: req.params.id,
        approved_by: req.user?.user_id,
      },
      error.message,
    );
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}
export async function rejectAnnouncementRequest(req, res) {
  try {
    const { id } = req.params;

    const { rejection_reason } = req.body;

    if (!rejection_reason) {
      return res.status(400).json({
        success: false,
        message: "A rejection reason is required.",
      });
    }
    const request = await getAnnouncementRequestById(id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Announcement request not found.",
      });
    }
    if (request.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: `This request has already been ${request.status.toLowerCase()}.`,
      });
    }

    const result = await updateAnnouncementRequestStatus(
      id,
      "REJECTED",
      req.user.user_id,
      rejection_reason,
      null,
    );
    if (result.changes === 0) {
      logInfo("Unable to reject announcement request", { request_id: id });
      return res.status(400).json({
        success: false,
        message: "Unable to reject announcement request.",
      });
    }
    logInfo("Announcement request rejected", {
      request_id: id,
      rejected_by: req.user.user_id,
    });
    res.json({
      success: true,
      message: "Announcement request rejected successfully.",
    });
  } catch (error) {
    logError(
      "Error rejecting announcement request",
      { request_id: req.params.id, rejected_by: req.user?.user_id },
      error.message,
    );
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}
