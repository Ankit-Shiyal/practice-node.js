import mongoose from "mongoose";

const connectDB = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is not defined in .env file");
        }

        const conn = await mongoose.connect(process.env.MONGO_URI);

        console.log(`mongodb connect successFully: ${conn.connection.host}`);
    } catch (error) {
        console.log("mongodb connection error:", error.message);
        throw error;
    }
};

export default connectDB;
