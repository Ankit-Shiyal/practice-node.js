import Joi from "joi";

const JobSchema = Joi.object({
    title: Joi.string().min(3).max(100).trim().required().messages({
        "string.min": "title must be minimum 3 characters long",
        "any.required": "title is required",
    }),
    description: Joi.string().min(20).max(5000).trim().required().messages({
        "string.min": "description must be minimum 20 characters long",
        "any.required": "description is required",
    }),
    companyName: Joi.string().min(2).max(100).trim().optional(),
    location: Joi.string().min(2).max(100).trim().required().messages({
        "any.required": "location is required",
    }),
    jobType: Joi.string()
        .valid("Full-Time", "Part-Time", "Contract", "Internship", "Remote")
        .required()
        .messages({
            "any.only": "invalid jobType",
            "any.required": "jobType is required",
        }),
    experienceLevel: Joi.string()
        .valid("Fresher", "1-3 Years", "3-5 Years", "5+ Years")
        .default("Fresher"),
    skillsRequired: Joi.array().items(Joi.string().trim().max(40)),
    salaryMin: Joi.number().min(0).default(0),
    salaryMax: Joi.number().min(Joi.ref("salaryMin")).default(0).messages({
        "number.min": "salaryMax must be greater than or equal to salaryMin",
    }),
    openings: Joi.number().integer().min(1).max(500).default(1),
    deadline: Joi.date().greater("now").optional().messages({
        "date.greater": "deadline must be a future date",
    }),
    status: Joi.string().valid("Open", "Closed").default("Open"),
});

export const jobUpdateSchema = JobSchema
    .fork(["title", "description", "location", "jobType"], (field) => field.optional())
    .fork(["salaryMax"], () => Joi.number().min(0))
    .fork(["deadline"], () => Joi.date().optional())
    .min(1);

export default JobSchema;
