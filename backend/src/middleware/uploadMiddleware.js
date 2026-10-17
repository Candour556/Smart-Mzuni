import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";

// ==========================================
// UPLOAD DIRECTORY
// ==========================================

const uploadDirectory = path.resolve(
    "uploads",
    "announcement-attachments"
);

// Create the directory automatically if it does not exist
if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, {
        recursive: true,
    });
}

// ==========================================
// ALLOWED FILE TYPES
// ==========================================

const allowedMimeTypes = new Set([
    "application/pdf",

    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

    "image/jpeg",
    "image/png",
]);

// ==========================================
// FILE STORAGE
// ==========================================

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname);

        const uniqueName = `${Date.now()}-${crypto
            .randomBytes(16)
            .toString("hex")}${extension}`;

        cb(null, uniqueName);
    },
});

// ==========================================
// FILE FILTER
// ==========================================

const fileFilter = (req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
        return cb(
            new Error(
                "Invalid file type. Only PDF, DOC, DOCX, JPG, JPEG, and PNG files are allowed."
            )
        );
    }

    cb(null, true);
};

// ==========================================
// MULTER CONFIGURATION
// ==========================================

const upload = multer({
    storage,

    fileFilter,

    limits: {
        // Maximum size of ONE file = 10 MB
        fileSize: 10 * 1024 * 1024,

        // Maximum number of files per announcement
        files: 5,
    },
});

// ==========================================
// EXPORT
// ==========================================

export default upload;