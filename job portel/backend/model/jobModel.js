import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
            trim: true,
        },
        companyName: {
            type: String,
            required: true,
            trim: true,
        },
        location: {
            type: String,
            required: true,
            trim: true,
        },
        jobType: {
            type: String,
            enum: ["Full-Time", "Part-Time", "Contract", "Internship", "Remote"],
            required: true,
        },
        experienceLevel: {
            type: String,
            enum: ["Fresher", "1-3 Years", "3-5 Years", "5+ Years"],
            default: "Fresher",
        },
        skillsRequired: [
            {
                type: String,
                trim: true,
            },
        ],
        salaryMin: {
            type: Number,
            min: 0,
            default: 0,
        },
        salaryMax: {
            type: Number,
            min: 0,
            default: 0,
        },
        openings: {
            type: Number,
            min: 1,
            default: 1,
        },
        deadline: {
            type: Date,
        },
        status: {
            type: String,
            enum: ["Open", "Closed"],
            default: "Open",
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
        deletedAt: {
            type: Date,
            default: null,
        },
        postedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        applicantsCount: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    {
        timestamps: true,
    }
);

jobSchema.index({
    title: "text",
    description: "text",
    companyName: "text",
    skillsRequired: "text",
});
jobSchema.index({ location: 1, jobType: 1, status: 1 });

const Job = mongoose.model("Job", jobSchema);

export default Job;
