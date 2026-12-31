import express from "express";
import userController from "../controller/userController.js";
import validate from "../middleware/validate.js";
import registerSchema, { loginSchema, updateSchema } from "../validation/registerSchema.js";
import auth from "../middleware/auth.js";
import checkRole from "../middleware/checkRole.js";
import { UserUploads, ResumeUploads } from "../middleware/uploads.js";
import { authLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

router.post(
    "/add",
    authLimiter,
    UserUploads.single("ProfilePic"),
    validate(registerSchema),
    userController.add
);

router.post("/login", authLimiter, validate(loginSchema), userController.login);

router.get("/authLogin", auth, userController.authLogin);

router.patch(
    "/update",
    auth,
    UserUploads.single("ProfilePic"),
    validate(updateSchema),
    userController.update
);

router.post(
    "/uploadResume",
    auth,
    checkRole("candidate"),
    ResumeUploads.single("resume"),
    userController.uploadResume
);

router.get("/savedJobs", auth, checkRole("candidate"), userController.getSavedJobs);
router.post("/savedJobs/:jobId", auth, checkRole("candidate"), userController.toggleSaveJob);

router.post("/logOut", auth, userController.logOut);

router.post("/logOutAll", auth, userController.logOutAll);

router.delete("/deleteUser", auth, userController.deleteUser);

export default router;
