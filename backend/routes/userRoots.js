import express from "express";
import { changePass, ChatBot, forgetPass, loginUser, logoutUser, predictResult, predictResult2, prevResult, registerUser, verification, verifyOTP } from "../controllers/userController.js";
import { userSchema, validator } from "../validator/validator.js";
import { isAuthenticated } from "../middleware/isAuthenticated.js";

const router = express.Router();
router.post("/register", validator(userSchema), registerUser);
router.post("/verify", verification);
router.post("/login", loginUser);
router.post("/logout", isAuthenticated, logoutUser);
router.post("/forgetPass", forgetPass);
router.post("/verifyOtp/:email", verifyOTP);
router.post("/changePass/:email", changePass);
router.post("/assessment", isAuthenticated, predictResult);
router.post("/assessment2", isAuthenticated, predictResult2);
router.post("/chat",isAuthenticated, ChatBot);
router.post("/results",isAuthenticated, prevResult)

export default router;