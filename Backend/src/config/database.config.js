import mongoose from "mongoose"

const connectDB=async()=>{
    try {
        const conn=await mongoose.connect(process.env.MONGO_URI,{
            autoIndex: process.env.NODE_ENV !== "production",
            maxPoolSize: 50,
            minPoolSize: 5,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });
        console.log(`MongoDB Connected`)
    } catch (error) {
        console.log(`Mongo Connection Failed:{error.message}`)
        process.exit(1)
    }
};

export default connectDB;