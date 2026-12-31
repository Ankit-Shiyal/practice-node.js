import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";
import HttpError from "./middleware/httpError.js";
import connectDB from "./config/db.js";
import rateLimiter from "./middleware/rateLimiter.js";
import userRoutes from "./routes/userRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config({ path: "./.env" });

const app = express();

app.use(rateLimiter);

app.use(helmet());

app.use(cors());

app.use(express.json());

app.use("/user", userRoutes);

app.use("/job", jobRoutes);

app.use("/application", applicationRoutes);

app.use("/admin", adminRoutes);

app.get("/", (req, res) => {
    res.send("hello from job portal server");
});

app.use((req, res, next) => {
    return next(new HttpError("route not found", 404));
});

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }
    res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "internal server error",
    });
});

const StartServer = async () => {
    try {
        await connectDB();

        const port = process.env.PORT || 5000;

        app.listen(port, (error) => {
            if (error) {
                console.log(error);
            }
            console.log(`server has running on port ${port}`);
        });
    } catch (error) {
        console.log(error.message);
        process.exit(1);
    }
};

StartServer();
