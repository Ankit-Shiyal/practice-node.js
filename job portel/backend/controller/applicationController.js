import Job from "../model/jobModel.js";
import Application from "../model/applicationModel.js";
import HttpError from "../middleware/httpError.js";

const applyJob = async (req, res, next) => {
    try {
        const jobId = req.params.jobId;
        const { coverLetter = "" } = req.body;
        const candidate = req.user;

        const job = await Job.findById(jobId);

        if (!job || job.isDeleted) {
            return next(new HttpError("job data not found", 404));
        }

        if (job.status !== "Open") {
            return next(new HttpError("this job is closed", 400));
        }

        if (job.deadline && new Date(job.deadline) < new Date()) {
            return next(new HttpError("application deadline has passed", 400));
        }

        const alreadyApplied = await Application.findOne({
            job: job._id,
            candidate: candidate._id,
        });

        if (alreadyApplied) {
            return next(new HttpError("you have already applied for this job", 409));
        }

        let resumeUrl = candidate.resumeUrl;
        let resumeName = candidate.resumeName || "Resume";

        if (req.file) {
            resumeUrl = req.file.path;
            resumeName = req.file.originalname;
        }

        if (!resumeUrl) {
            return next(
                new HttpError(
                    "resume is required. upload in profile or attach with application",
                    400
                )
            );
        }

        const newApplication = await Application.create({
            job: job._id,
            candidate: candidate._id,
            recruiter: job.postedBy,
            resumeUrl,
            resumeName,
            coverLetter,
            status: "Applied",
            statusHistory: [{ status: "Applied", note: "Application submitted" }],
        });

        await Job.findByIdAndUpdate(job._id, { $inc: { applicantsCount: 1 } });

        res.status(201).json({
            success: true,
            message: "job applied successFully",
            data: newApplication,
        });
    } catch (error) {
        return next(new HttpError(error.message, error.statusCode || 500));
    }
};

const getMyApplications = async (req, res, next) => {
    try {
        let { page = 1, limit = 10, status } = req.query;
        page = Number(page);
        limit = Number(limit);

        const filter = { candidate: req.user._id };

        if (status) {
            filter.status = status;
        }

        const totalApplications = await Application.countDocuments(filter);

        const applications = await Application.find(filter)
            .populate(
                "job",
                "title companyName location jobType salaryMin salaryMax status deadline"
            )
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            message: "applications fetched successFully",
            totalApplications,
            totalPages: Math.ceil(totalApplications / limit),
            currentPage: page,
            data: applications,
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const getJobApplications = async (req, res, next) => {
    try {
        const jobId = req.params.jobId;
        let { page = 1, limit = 20, status } = req.query;
        page = Number(page);
        limit = Number(limit);

        const job = await Job.findById(jobId);

        if (!job) {
            return next(new HttpError("job data not found", 404));
        }

        const isOwner = job.postedBy.toString() === req.user._id.toString();
        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return next(new HttpError("only job owner or admin can view applicants", 403));
        }

        const filter = { job: job._id };

        if (status) {
            filter.status = status;
        }

        const totalApplications = await Application.countDocuments(filter);

        const applications = await Application.find(filter)
            .populate(
                "candidate",
                "name email phone location headline skills experienceYears education portfolioUrl ProfilePic"
            )
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            message: "job applicants fetched successFully",
            jobTitle: job.title,
            totalApplications,
            totalPages: Math.ceil(totalApplications / limit),
            currentPage: page,
            data: applications,
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

const updateApplicationStatus = async (req, res, next) => {
    try {
        const { status, note = "" } = req.body;

        const application = await Application.findById(req.params.id);

        if (!application) {
            return next(new HttpError("application data not found", 404));
        }

        if (application.recruiter.toString() !== req.user._id.toString()) {
            return next(
                new HttpError("only job owner can update application status", 403)
            );
        }

        application.status = status;
        application.statusHistory.push({
            status,
            note,
            changedAt: new Date(),
        });

        await application.save();

        res.status(200).json({
            success: true,
            message: "application status updated successFully",
            data: application,
        });
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

export default {
    applyJob,
    getMyApplications,
    getJobApplications,
    updateApplicationStatus,
};
