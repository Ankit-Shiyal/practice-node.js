import express from "express";
import auth from "../middleware/auth.js";
import checkRole from "../middleware/checkRole.js";
import validate from "../middleware/validate.js";
import { ResumeUploads } from "../middleware/uploads.js";
import applicationController from "../controller/applicationController.js";
import ApplicationSchema, { statusUpdateSchema } from "../validation/applicationSchema.js";

const router = express.Router();

router.post(
    "/apply/:jobId",
    auth,
    checkRole("candidate"),
    ResumeUploads.single("resume"),
    validate(ApplicationSchema),
    applicationController.applyJob
);

router.get(
    "/myApplications",
    auth,
    checkRole("candidate"),
    applicationController.getMyApplications
);

router.get(
    "/jobApplicants/:jobId",
    auth,
    checkRole("recruiter", "admin"),
    applicationController.getJobApplications
);

router.patch(
    "/updateStatus/:id",
    auth,
    checkRole("recruiter"),
    validate(statusUpdateSchema),
    applicationController.updateApplicationStatus
);

export default router;
