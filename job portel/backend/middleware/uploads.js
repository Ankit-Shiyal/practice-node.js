import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import HttpError from "./httpError.js";

const createUploads = ({
    folder,
    resource_type = "auto",
    fileSize = 1024 * 1024 * 20,
    allowed_formats = [],
    MimeType = [],
}) => {
    const storage = new CloudinaryStorage({
        cloudinary,
        params: async (req, file) => {
            return {
                folder,
                resource_type,
                allowed_formats,
            };
        },
    });

    return multer({
        storage,
        limits: {
            fileSize,
        },
        fileFilter: (req, file, cb) => {
            if (MimeType.length && !MimeType.includes(file.mimetype)) {
                return cb(
                    new HttpError(
                        `invalid mimetype, allowed mimetype: ${MimeType.join(", ")}`,
                        400
                    ),
                    false
                );
            } else {
                cb(null, true);
            }
        },
    });
};

export const UserUploads = createUploads({
    folder: "JobPortal/ProfilePic",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    MimeType: [
        "image/jpg",
        "image/jpeg",
        "image/png",
        "image/webp",
    ],
});

export const ResumeUploads = createUploads({
    folder: "JobPortal/resumes",
    resource_type: "raw",
    allowed_formats: ["pdf", "doc", "docx"],
    MimeType: [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
});
