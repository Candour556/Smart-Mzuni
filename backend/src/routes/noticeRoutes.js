import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";
import { noticeSchemas } from "../utils/validationSchemas.js";

import {
    getNotices,
    getNotice,
    downloadNoticeAttachment,
    addNotice,
    editNotice,
    togglePin,
    removeNotice
} from "../controllers/noticeController.js";



const router = express.Router();
router.get(
    "/",
    authenticateToken,
    getNotices
);

router.get( 
    "/attachments/:attachmentId/download",
     authenticateToken,
      downloadNoticeAttachment );

router.get(
    "/:id",
    authenticateToken,
    validate(noticeSchemas.getById),
    getNotice
);

router.post(
    "/",
    authenticateToken,
    validate(noticeSchemas.create),
    addNotice
);
router.put(
    "/:id",
    authenticateToken,
    validate(noticeSchemas.update),
    editNotice
);

router.patch(
    "/:id/pin",
    authenticateToken,
    authorizeRoles("Administrator", "SRC Member"),
    validate(noticeSchemas.getById),
    togglePin
);

router.delete(
    "/:id",
    authenticateToken,
    authorizeRoles("Administrator", "SRC Member"),
    validate(noticeSchemas.getById),
    removeNotice
);



export default router;