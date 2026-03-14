import express from "express";
import "dotenv/config";
import connectDb from "./mongo/db.js";
import userRouter from "./routes/userRoots.js";
import cors from "cors"


const app = express();
const port = 8000;

app.use(cors({
  origin: "http://localhost:5173", // your frontend
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));



app.use(express.json());



app.use("/user", userRouter);

app.listen(port, () => {
    connectDb();
    console.log(`app is listening at ${port}`);
});