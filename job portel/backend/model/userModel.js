import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: true,
            minlength: 6,
            select: false,
            validate: (value) => {
                if (value.toLowerCase() === "password") {
                    throw new Error("password can not use password key word");
                }
            },
        },
        phone: {
            type: String,
            trim: true,
        },
        role: {
            type: String,
            enum: ["candidate", "recruiter", "admin"],
            default: "candidate",
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
        deletedAt: {
            type: Date,
            default: null,
        },
        ProfilePic: {
            type: String,
            default: "",
        },
        cloudinary_id: {
            type: String,
            default: "",
        },

        location: { type: String, trim: true, default: "" },
        headline: { type: String, trim: true, default: "" },
        bio: { type: String, trim: true, default: "" },
        skills: [{ type: String, trim: true }],
        experienceYears: { type: Number, min: 0, default: 0 },
        education: [
            {
                degree: { type: String, trim: true, required: true },
                institution: { type: String, trim: true, required: true },
                year: { type: Number },
            },
        ],
        portfolioUrl: { type: String, trim: true, default: "" },
        resumeUrl: { type: String, default: "" },
        resumeName: { type: String, default: "" },
        resume_cloudinary_id: { type: String, default: "" },
        savedJobs: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Job",
            },
        ],

        companyName: { type: String, trim: true, default: "" },
        companyWebsite: { type: String, trim: true, default: "" },
        companyLocation: { type: String, trim: true, default: "" },
        companyDescription: { type: String, trim: true, default: "" },

        tokens: [
            {
                token: {
                    type: String,
                    required: true,
                },
            },
        ],
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

userSchema.virtual("jobs", {
    ref: "Job",
    localField: "_id",
    foreignField: "postedBy",
});

userSchema.virtual("applications", {
    ref: "Application",
    localField: "_id",
    foreignField: "candidate",
});

userSchema.pre("save", async function () {
    const user = this;

    if (user.isModified("password")) {
        user.password = await bcrypt.hash(user.password, 10);
    }
});

userSchema.statics.findByCredentials = async function (email, password) {
    const user = await this.findOne({ email: email.toLowerCase().trim() }).select(
        "+password"
    );

    if (!user) {
        return null;
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        return null;
    }

    return user;
};

userSchema.methods.generateAuthToken = async function () {
    const user = this;

    const token = jwt.sign(
        { _id: user._id.toString(), role: user.role },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "7d",
        }
    );

    if (!token) {
        throw new Error("auth token not generated");
    }

    user.tokens = user.tokens.concat({ token });

    if (user.tokens.length > 10) {
        user.tokens = user.tokens.slice(-10);
    }

    await user.save();

    return token;
};

userSchema.methods.toJSON = function () {
    const userObject = this.toObject();

    delete userObject.password;
    delete userObject.tokens;
    delete userObject.__v;

    return userObject;
};

const User = mongoose.model("User", userSchema);

export default User;
