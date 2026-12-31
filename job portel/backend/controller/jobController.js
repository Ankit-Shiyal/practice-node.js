import Job from "../model/jobModel.js";
import Application from "../model/applicationModel.js";
import User from "../model/userModel.js";
import HttpError from "../middleware/httpError.js";

const addJob = async (req, res, next) => {
    try {
        const {
            title,
            description,
            companyName,
            location,
            jobType,
            experienceLevel,
            skillsRequired,
            salaryMin,
            salaryMax,
            openings,
            deadline,
            status,
        } = req.body;

        const finalCompany = companyName || req.user.companyName;

        if (!finalCompany) {
            return next(new HttpError("companyName is required", 400));
        }

        const newJob = await Job.create({
            title,
            description,
            companyName: finalCompany,
            location,
            jobType,
            experienceLevel,
            skillsRequired: skillsRequired || [],
            salaryMin,
            salaryMax,
            openings,
            deadline,
            status: status || "Open",
            postedBy: req.user._id,
        });

        res.status(201).json({
            success: true,
            message: "new job created successFully",
            data: newJob,
        });
    } catch (error) {
        return next(new HttpError(error.message, error.statusCode || 500));
    }
};

const getAllJobs = async (req, res, next) => {
    try {
        let {
            page = 1,
            limit = 10,
            location,
            jobType,
            experienceLevel,
            minSalary,
            maxSalary,
            search,
            sort = "createdAt",
            order = "desc",
        } = req.query;

        page = Number(page);
        limit = Number(limit);

        const filter = { isDeleted: false, status: "Open" };

        if (location) {
            filter.location = { $regex: location, $options: "i" };
        }

        if (jobType) {
            filter.jobType = jobType;
        }

        if (experienceLevel) {
            filter.experienceLevel = experienceLevel;
        }

        if (minSalary) {
            filter.salaryMax = { $gte: Number(minSalary) };
        }

        if (maxSalary) {
            filter.salaryMin = { $lte: Number(maxSalary) };
        }

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { companyName: { $regex: search, $options: "i" } },
                { skillsRequired: { $regex: search, $options: "i" } },
            ];
        }

        const sortOption = {
            [sort]: order === "asc" ? 1 : -1,
        };

        const totalJobs = await Job.countDocuments(filter);

        const jobs = await Job.find(filter)
            .populate("postedBy", "name companyName companyLocation ProfilePic")
            .sort(sortOption)
            .skip((page - 1) * limit)
            .limit(limit)
            .lean();

        res.status(200).json({
            success: true,
            message: "All jobs fetched successFully",
            totalJobs,
            totalPages: Math.ceil(totalJobs / limit),
            currentPage: page,
            data: jobs,
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const getJobById = async (req, res, next) => {
    try {
        const job = await Job.findById(req.params.id).populate(
            "postedBy",
            "name companyName companyWebsite companyLocation companyDescription ProfilePic"
        );

        if (!job || job.isDeleted) {
            return next(new HttpError("job data not found", 404));
        }

        res.status(200).json({
            success: true,
            message: "job details fetched successFully",
            data: job,
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const getMyJobs = async (req, res, next) => {
    try {
        let { page = 1, limit = 10, status } = req.query;
        page = Number(page);
        limit = Number(limit);

        const filter = { postedBy: req.user._id, isDeleted: false };

        if (status && ["Open", "Closed"].includes(status)) {
            filter.status = status;
        }

        const totalJobs = await Job.countDocuments(filter);

        const jobs = await Job.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            message: "recruiter jobs fetched successFully",
            totalJobs,
            totalPages: Math.ceil(totalJobs / limit),
            currentPage: page,
            data: jobs,
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const updateJob = async (req, res, next) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job || job.isDeleted) {
            return next(new HttpError("job not found", 404));
        }

        if (job.postedBy.toString() !== req.user._id.toString()) {
            return next(new HttpError("only job owner can update this job", 403));
        }

        const updates = Object.keys(req.body);
        const allowedFields = [
            "title",
            "description",
            "companyName",
            "location",
            "jobType",
            "experienceLevel",
            "skillsRequired",
            "salaryMin",
            "salaryMax",
            "openings",
            "deadline",
            "status",
        ];

        const isValidUpdates = updates.every((field) => allowedFields.includes(field));

        if (!isValidUpdates) {
            return next(new HttpError("invalid update fields", 400));
        }

        const nextSalaryMin =
            req.body.salaryMin !== undefined ? Number(req.body.salaryMin) : job.salaryMin;
        const nextSalaryMax =
            req.body.salaryMax !== undefined ? Number(req.body.salaryMax) : job.salaryMax;

        if (nextSalaryMax > 0 && nextSalaryMax < nextSalaryMin) {
            return next(
                new HttpError("salaryMax must be greater than or equal to salaryMin", 400)
            );
        }

        updates.forEach((field) => {
            job[field] = req.body[field];
        });

        await job.save();

        res.status(200).json({
            success: true,
            message: "job updated successFully",
            data: job,
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const deleteJob = async (req, res, next) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return next(new HttpError("job data not found", 404));
        }

        const isOwner = job.postedBy.toString() === req.user._id.toString();
        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return next(new HttpError("only job owner or admin can delete job", 403));
        }

        if (isAdmin) {
            await Application.deleteMany({ job: job._id });
            await User.updateMany({ savedJobs: job._id }, { $pull: { savedJobs: job._id } });
            await job.deleteOne();

            return res.status(200).json({
                success: true,
                message: "job hard deleted by admin successFully",
            });
        }

        if (job.isDeleted) {
            return next(new HttpError("job is already deleted", 400));
        }

        job.isDeleted = true;
        job.deletedAt = new Date();
        job.status = "Closed";
        await job.save();

        res.status(200).json({
            success: true,
            message: "jobs deleted successFully",
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

export default {
    addJob,
    getAllJobs,
    getJobById,
    getMyJobs,
    updateJob,
    deleteJob,
};
