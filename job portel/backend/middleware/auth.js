import jwt from "jsonwebtoken";
import User from "../model/userModel.js";
import HttpError from "./httpError.js";

const auth = async function (req, res, next) {
    try {
        const authHeader = req.header("Authorization");

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return next(new HttpError("auth header is not defined", 401));
        }

        const token = authHeader.replace("Bearer ", "").trim();

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findOne({
            _id: decoded._id,
            "tokens.token": token,
        });

        if (!user) {
            return next(new HttpError("token not found or expired", 401));
        }

        if (user.isDeleted) {
            return next(new HttpError("this account has been deleted", 403));
        }

        if (!user.isActive) {
            return next(new HttpError("your account is blocked by admin", 403));
        }

        req.user = user;
        req.token = token;

        next();
    } catch (error) {
        return next(new HttpError("invalid or expired token", 401));
    }
};

export default auth;
