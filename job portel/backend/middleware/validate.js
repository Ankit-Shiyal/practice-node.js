import HttpError from "./httpError.js";

const validate = (schema) => (req, res, next) => {
    try {
        const { error, value } = schema.validate(req.body, {
            abortEarly: true,
            allowUnknown: false,
        });

        if (error) {
            return next(new HttpError(error.details[0].message, 400));
        }

        req.body = value;
        next();
    } catch (error) {
        return next(new HttpError(error.message, 500));
    }
};

export default validate;
