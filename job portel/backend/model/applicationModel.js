import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
    {
        job: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            required: true,
        },
        candidate: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        recruiter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        resumeUrl: {
            type: String,
            required: true,
        },
        resumeName: {
            type: String,
            default: "Resume",
        },
        coverLetter: {
            type: String,
            trim: true,
            default: "",
        },
        status: {
            type: String,
            enum: ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"],
            default: "Applied",
        },
        statusHistory: [
            {
                status: {
                    type: String,
                    enum: ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"],
                    required: true,
                },
                note: {
                    type: String,
                    trim: true,
                    default: "",
                },
                changedAt: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
    },
    {
        timestamps: true,
    }
);

applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });

const Application = mongoose.model("Application", applicationSchema);

export default Application;
