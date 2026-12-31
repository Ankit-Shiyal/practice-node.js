import rateLimit from "express-rate-limit";

const rateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 150,
    message: {
        success: false,
        message: "Too many requests, please try again later",
    },
});

export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    message: {
        success: false,
        message: "Too many login/register requests, please try again later",
    },
});

export default rateLimiter;
