import Joi from "joi";

const ApplicationSchema = Joi.object({
    coverLetter: Joi.string().max(2000).trim().optional().allow(""),
});

export const statusUpdateSchema = Joi.object({
    status: Joi.string()
        .valid("Applied", "Shortlisted", "Interview", "Selected", "Rejected")
        .required()
        .messages({
            "any.only": "invalid application status",
            "any.required": "status is required",
        }),
    note: Joi.string().max(500).trim().optional().allow(""),
});

export default ApplicationSchema;
