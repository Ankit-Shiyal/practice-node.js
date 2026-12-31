import cloudinary from "../config/cloudinary.js";
import HttpError from "../middleware/httpError.js";
import User from "../model/userModel.js";
import Job from "../model/jobModel.js";

const add = async (req, res, next) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            role,
            adminSecret,
            companyName,
            companyWebsite,
            companyLocation,
            companyDescription,
        } = req.body;

        const alreadyUser = await User.findOne({ email: email.toLowerCase().trim() });

        if (alreadyUser) {
            return next(new HttpError("This email is already registered", 409));
        }

        const userRole = role || "candidate";
        if (userRole === "admin") {
            if (!process.env.ADMIN_SECRET || adminSecret !== process.env.ADMIN_SECRET) {
                return next(new HttpError("invalid admin secret key", 403));
            }
        }

        const newUser = new User({
            name,
            email,
            password,
            phone,
            role: userRole,
            ProfilePic: req.file?.path || "",
            cloudinary_id: req.file?.filename || "",
            ...(userRole === "recruiter" && {
                companyName,
                companyWebsite,
                companyLocation,
                companyDescription,
            }),
        });

        await newUser.save();

        const token = await newUser.generateAuthToken();

        res.status(201).json({
            success: true,
            message: "new user created successFully",
            token,
            data: newUser,
        });
    } catch (error) {
        return next(new HttpError(error.message, error.statusCode || 500));
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const userLogin = await User.findByCredentials(email, password);

        if (!userLogin) {
            return next(new HttpError("invalid email or password", 401));
        }

        if (userLogin.isDeleted) {
            return next(new HttpError("this account has been deleted", 403));
        }

        if (!userLogin.isActive) {
            return next(new HttpError("your account is blocked by admin", 403));
        }

        const token = await userLogin.generateAuthToken();

        res.status(200).json({
            success: true,
            message: "login successFully",
            token,
            data: userLogin,
        });
    } catch (error) {
        return next(new HttpError(error.message, error.statusCode || 500));
    }
};

const authLogin = async (req, res, next) => {
    try {
        const user = req.user;

        if (!user) {
            return next(new HttpError("auth user is not found", 404));
        }

        res.status(200).json({
            success: true,
            message: "auth user fetched successFully",
            data: user,
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const update = async (req, res, next) => {
    try {
        const user = req.user;

        const updates = Object.keys(req.body);

        let allowedFields = ["name", "phone", "location"];

        if (user.role === "candidate") {
            allowedFields = [
                ...allowedFields,
                "headline",
                "bio",
                "skills",
                "experienceYears",
                "education",
                "portfolioUrl",
            ];
        }

        if (user.role === "recruiter") {
            allowedFields = [
                ...allowedFields,
                "companyName",
                "companyWebsite",
                "companyLocation",
                "companyDescription",
            ];
        }

        const isValidUpdates = updates.every((field) => allowedFields.includes(field));

        if (!isValidUpdates) {
            return next(new HttpError("invalid update fields", 400));
        }

        updates.forEach((field) => {
            user[field] = req.body[field];
        });

        if (req.file) {
            if (user.cloudinary_id) {
                await cloudinary.uploader.destroy(user.cloudinary_id).catch(() => {});
            }
            user.ProfilePic = req.file?.path;
            user.cloudinary_id = req.file?.filename;
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: "user updated successFully",
            data: user,
        });
    } catch (error) {
        return next(new HttpError(error.message, error.statusCode || 500));
    }
};

const uploadResume = async (req, res, next) => {
    try {
        if (!req.file) {
            return next(new HttpError("resume file is required (PDF, DOC or DOCX)", 400));
        }

        const user = req.user;

        if (user.resume_cloudinary_id) {
            await cloudinary.uploader
                .destroy(user.resume_cloudinary_id, { resource_type: "raw" })
                .catch(() => {});
        }

        user.resumeUrl = req.file.path;
        user.resumeName = req.file.originalname;
        user.resume_cloudinary_id = req.file.filename;

        await user.save();

        res.status(200).json({
            success: true,
            message: "resume uploaded successFully",
            data: {
                resumeUrl: user.resumeUrl,
                resumeName: user.resumeName,
            },
        });
    } catch (error) {
        return next(new HttpError(error.message, error.statusCode || 500));
    }
};

const toggleSaveJob = async (req, res, next) => {
    try {
        const { jobId } = req.params;

        const job = await Job.findById(jobId);

        if (!job) {
            return next(new HttpError("job not found", 404));
        }

        const user = req.user;
        const alreadySaved = user.savedJobs.some((id) => id.toString() === jobId);

        if (alreadySaved) {
            user.savedJobs = user.savedJobs.filter((id) => id.toString() !== jobId);
        } else {
            user.savedJobs.push(job._id);
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: alreadySaved ? "job removed from saved list" : "job saved successFully",
            saved: !alreadySaved,
            savedJobs: user.savedJobs,
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const getSavedJobs = async (req, res, next) => {
    try {
        await req.user.populate({
            path: "savedJobs",
            populate: { path: "postedBy", select: "name companyName ProfilePic" },
        });

        res.status(200).json({
            success: true,
            message: "saved jobs fetched successFully",
            data: req.user.savedJobs,
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const logOut = async (req, res, next) => {
    try {
        req.user.tokens = req.user.tokens.filter((t) => t.token !== req.token);

        await req.user.save();

        res.status(200).json({
            success: true,
            message: "logout successFully",
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const logOutAll = async (req, res, next) => {
    try {
        req.user.tokens = [];

        await req.user.save();

        res.status(200).json({
            success: true,
            message: "logoutAll successFully",
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const deleteUser = async (req, res, next) => {
    try {
        const user = req.user;

        user.isDeleted = true;
        user.deletedAt = new Date();
        user.isActive = false;
        user.tokens = [];

        if (user.role === "recruiter") {
            await Job.updateMany(
                { postedBy: user._id, status: "Open" },
                { status: "Closed" }
            );
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: "account deleted (soft delete) successFully",
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

export default {
    add,
    login,
    authLogin,
    update,
    uploadResume,
    toggleSaveJob,
    getSavedJobs,
    logOut,
    logOutAll,
    deleteUser,
};
