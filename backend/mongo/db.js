import mongoose from "mongoose"
const connectDb = async()=>{
    try {
        await mongoose.connect("mongodb://localhost:27017/heart-disease-predictor");
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.log("MongoDb connection error ", error);
    }
}
export default connectDb;