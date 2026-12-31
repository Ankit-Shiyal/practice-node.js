import express from "express";
import auth from "../middleware/auth.js";
import checkRole from "../middleware/checkRole.js";
import adminController from "../controller/adminController.js";
import jobController from "../controller/jobController.js";

const router = express.Router();

router.use(auth, checkRole("admin"));

router.get("/dashBordStatics", adminController.dashBordStatics);

router.get("/getAll", adminController.getAll);
router.patch("/toggleUserStatus/:id", adminController.toggleUserStatus);
router.delete("/deleteUser/:id", adminController.deleteUser);

router.get("/getAllJobs", adminController.getAllJobs);
router.delete("/deleteJob/:id", jobController.deleteJob);

router.get("/getAllApplications", adminController.getAllApplications);

export default router;
