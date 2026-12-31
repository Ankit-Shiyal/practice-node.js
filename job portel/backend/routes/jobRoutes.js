import express from "express";
import auth from "../middleware/auth.js";
import checkRole from "../middleware/checkRole.js";
import validate from "../middleware/validate.js";
import jobController from "../controller/jobController.js";
import JobSchema, { jobUpdateSchema } from "../validation/jobSchema.js";

const router = express.Router();

router.post(
    "/addJob",
    auth,
    checkRole("recruiter"),
    validate(JobSchema),
    jobController.addJob
);

router.get("/getAllJobs", jobController.getAllJobs);

router.get("/myJobs", auth, checkRole("recruiter"), jobController.getMyJobs);

router.get("/:id", jobController.getJobById);

router.patch(
    "/updateJob/:id",
    auth,
    checkRole("recruiter"),
    validate(jobUpdateSchema),
    jobController.updateJob
);

router.delete(
    "/deleteJob/:id",
    auth,
    checkRole("recruiter", "admin"),
    jobController.deleteJob
);

export default router;
