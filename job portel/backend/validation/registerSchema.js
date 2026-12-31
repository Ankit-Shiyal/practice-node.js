import Joi from "joi";

const registerSchema = Joi.object({
    name: Joi.string().min(2).max(50).required().trim().messages({
        "string.base": "name must be in string",
        "string.min": "name must be at least 2 characters long",
        "string.max": "name must be maximum 50 characters long",
        "any.required": "name is required",
    }),
    email: Joi.string().email().lowercase().trim().required().messages({
        "string.base": "email must be in string",
        "string.email": "Please enter a valid email",
        "any.required": "email is required",
    }),
    password: Joi.string().min(6).max(30).required().messages({
        "string.base": "password must be in string",
        "string.min": "password must be 6 characters long",
        "string.max": "password must be maximum 30 characters long",
        "any.required": "password is required",
    }),
    phone: Joi.string().pattern(/^[0-9]{10}$/).optional().allow("").messages({
        "string.pattern.base": "phone must be exactly 10 digits",
    }),
    role: Joi.string()
        .valid("candidate", "recruiter", "admin")
        .default("candidate")
        .messages({
            "any.only": "role must be candidate, recruiter or admin",
        }),
    adminSecret: Joi.string().when("role", {
        is: "admin",
        then: Joi.required().messages({
            "any.required": "adminSecret is required for admin signup",
        }),
        otherwise: Joi.optional().allow(""),
    }),
    companyName: Joi.string().max(100).trim().when("role", {
        is: "recruiter",
        then: Joi.required().messages({
            "any.required": "companyName is required for recruiter",
        }),
        otherwise: Joi.optional().allow(""),
    }),
    companyWebsite: Joi.string().uri().optional().allow(""),
    companyLocation: Joi.string().max(100).trim().optional().allow(""),
    companyDescription: Joi.string().max(1000).trim().optional().allow(""),
});

export const loginSchema = Joi.object({
    email: Joi.string().email().lowercase().trim().required().messages({
        "string.email": "Please enter a valid email",
        "any.required": "email is required",
    }),
    password: Joi.string().required().messages({
        "any.required": "password is required",
    }),
});

export const updateSchema = Joi.object({
    name: Joi.string().min(2).max(50).trim(),
    phone: Joi.string().pattern(/^[0-9]{10}$/).allow("").messages({
        "string.pattern.base": "phone must be exactly 10 digits",
    }),
    location: Joi.string().max(100).trim().allow(""),
    headline: Joi.string().max(120).trim().allow(""),
    bio: Joi.string().max(1000).trim().allow(""),
    skills: Joi.array().items(Joi.string().trim().max(40)),
    experienceYears: Joi.number().min(0).max(50),
    education: Joi.array().items(
        Joi.object({
            degree: Joi.string().trim().required(),
            institution: Joi.string().trim().required(),
            year: Joi.number().integer().min(1950).max(2100).optional(),
        })
    ),
    portfolioUrl: Joi.string().uri().allow(""),
    companyName: Joi.string().max(100).trim().allow(""),
    companyWebsite: Joi.string().uri().allow(""),
    companyLocation: Joi.string().max(100).trim().allow(""),
    companyDescription: Joi.string().max(1000).trim().allow(""),
}).min(1);

export default registerSchema;
