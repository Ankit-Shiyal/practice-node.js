import cloudinary from "../config/cloudinary.js";
import HttpError from "../middleware/httpError.js";
import User from "../model/userModel.js";
import Job from "../model/jobModel.js";
import Application from "../model/applicationModel.js";

const getAll = async (req, res, next) => {
    try {
        let { role, isActive, isDeleted, search, page = 1, limit = 10 } = req.query;
        page = Number(page);
        limit = Number(limit);

        const filter = {};

        if (role && ["candidate", "recruiter", "admin"].includes(role)) {
            filter.role = role;
        }

        if (isActive !== undefined && isActive !== "") {
            filter.isActive = isActive === "true";
        }

        if (isDeleted !== undefined && isDeleted !== "") {
            filter.isDeleted = isDeleted === "true";
        }

        if (search) {
            const regex = { $regex: search.trim(), $options: "i" };
            filter.$or = [{ name: regex }, { email: regex }, { companyName: regex }];
        }

        const totalUsers = await User.countDocuments(filter);

        const users = await User.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            message: "all User data fetched successFully",
            totalUsers,
            totalPages: Math.ceil(totalUsers / limit),
            currentPage: page,
            data: users,
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const toggleUserStatus = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return next(new HttpError("user not found", 404));
        }

        if (user._id.toString() === req.user._id.toString()) {
            return next(new HttpError("admin cannot block own account", 400));
        }

        if (user.role === "admin") {
            return next(new HttpError("cannot block another admin", 403));
        }

        user.isActive = !user.isActive;
        if (!user.isActive) {
            user.tokens = [];
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: `user ${user.isActive ? "unblocked" : "blocked"} successFully`,
            data: user,
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const deleteUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return next(new HttpError("user not found", 404));
        }

        if (user._id.toString() === req.user._id.toString()) {
            return next(new HttpError("admin cannot delete own account", 400));
        }

        if (user.role === "admin") {
            return next(new HttpError("cannot delete another admin", 403));
        }

        if (user.cloudinary_id) {
            await cloudinary.uploader.destroy(user.cloudinary_id).catch(() => {});
        }
        if (user.resume_cloudinary_id) {
            await cloudinary.uploader
                .destroy(user.resume_cloudinary_id, { resource_type: "raw" })
                .catch(() => {});
        }

        if (user.role === "recruiter") {
            const recruiterJobs = await Job.find({ postedBy: user._id }).select("_id");
            const jobIds = recruiterJobs.map((j) => j._id);
            await Promise.all([
                Application.deleteMany({ job: { $in: jobIds } }),
                User.updateMany(
                    { savedJobs: { $in: jobIds } },
                    { $pull: { savedJobs: { $in: jobIds } } }
                ),
                Job.deleteMany({ postedBy: user._id }),
            ]);
        }

        if (user.role === "candidate") {
            const candidateApps = await Application.find({ candidate: user._id }).select("job");
            await Promise.all(
                candidateApps.map((app) =>
                    Job.findByIdAndUpdate(app.job, { $inc: { applicantsCount: -1 } })
                )
            );
            await Application.deleteMany({ candidate: user._id });
        }

        await user.deleteOne();

        res.status(200).json({
            success: true,
            message: "user deleted successFully",
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const getAllJobs = async (req, res, next) => {
    try {
        let { status, isDeleted, search, page = 1, limit = 10 } = req.query;
        page = Number(page);
        limit = Number(limit);

        const filter = {};

        if (status && ["Open", "Closed"].includes(status)) {
            filter.status = status;
        }

        if (isDeleted !== undefined && isDeleted !== "") {
            filter.isDeleted = isDeleted === "true";
        }

        if (search) {
            const regex = { $regex: search.trim(), $options: "i" };
            filter.$or = [{ title: regex }, { companyName: regex }, { location: regex }];
        }

        const totalJobs = await Job.countDocuments(filter);

        const jobs = await Job.find(filter)
            .populate("postedBy", "name email companyName isActive")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            message: "all jobs fetched successFully",
            totalJobs,
            totalPages: Math.ceil(totalJobs / limit),
            currentPage: page,
            data: jobs,
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const getAllApplications = async (req, res, next) => {
    try {
        let { status, page = 1, limit = 10 } = req.query;
        page = Number(page);
        limit = Number(limit);

        const filter = {};
        if (status) {
            filter.status = status;
        }

        const totalApplications = await Application.countDocuments(filter);

        const applications = await Application.find(filter)
            .populate("job", "title companyName location")
            .populate("candidate", "name email")
            .populate("recruiter", "name email companyName")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            message: "all applications fetched successFully",
            totalApplications,
            totalPages: Math.ceil(totalApplications / limit),
            currentPage: page,
            data: applications,
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const dashBordStatics = async (req, res, next) => {
    try {
        const totalUsers = await User.aggregate([
            {
                $group: {
                    _id: "$role",
                    count: { $sum: 1 },
                },
            },
        ]);

        const activeUsers = await User.aggregate([
            {
                $group: {
                    _id: "$isActive",
                    count: { $sum: 1 },
                },
            },
        ]);

        const totalJobs = await Job.aggregate([
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 },
                },
            },
        ]);

        const jobsByType = await Job.aggregate([
            {
                $group: {
                    _id: "$jobType",
                    count: { $sum: 1 },
                },
            },
        ]);

        const totalApplications = await Application.aggregate([
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 },
                },
            },
        ]);

        const [usersCount, jobsCount, applicationsCount] = await Promise.all([
            User.countDocuments(),
            Job.countDocuments(),
            Application.countDocuments(),
        ]);

        res.status(200).json({
            success: true,
            message: "Dashboard statistics data fetched successFully",
            totals: {
                users: usersCount,
                jobs: jobsCount,
                applications: applicationsCount,
            },
            totalUsers,
            activeUsers,
            totalJobs,
            jobsByType,
            totalApplications,
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

export default {
    getAll,
    toggleUserStatus,
    deleteUser,
    getAllJobs,
    getAllApplications,
    dashBordStatics,
};
