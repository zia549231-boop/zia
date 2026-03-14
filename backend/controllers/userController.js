import { User } from "../models/userModel.js";
import bcrypt from "bcryptjs";
import { verifyEmail } from "../verify email/verifyMail.js";
import jwt from "jsonwebtoken";
import { Session } from "../models/sessionModel.js";
import { sendOtpMail } from "../verify email/sendOtpMail.js";
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.API_SECRET_KEY);


const getGeminiExplanation = async (data) => {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `
           You are a health assistant.
           Explain the following health result in very simple language.

           Health Result:
           ${JSON.stringify(data, null, 2)}

           Rules:
           - Do not give medical advice
           - Do not prescribe medicine
           - Keep explanation short (4–6 lines)
           - Use simple English
           `;

  const result = await model.generateContent(prompt);
  return result.response.text();
};



//to register User 
export const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }
    const hashPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      username,
      email,
      password: hashPassword,
    });
    const token = jwt.sign({ id: newUser._id }, process.env.SECRET_KEY, {
      expiresIn: "10m",
    });
    await verifyEmail(token, email);
    newUser.token = token;
    await newUser.save();
    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data: newUser,
    });
  } catch (error) {
    await User.findByIdAndDelete(newUser._id);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
//for verifying that mail is correct or not
export const verification = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authorization token is missing or invalid",
      });
    }
    const token = authHeader.split(" ")[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.SECRET_KEY);
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        return res.status(400).json({
          success: false,
          message: "Authorization token has expired",
        });
      }
      return res.status(400).json({
        success: false,
        message: "Authorization token Verification failed",
      });
    }
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    user.token = null;
    user.isVerified = true;
    await user.save();
    return res.status(200).json({
      success: true,
      message: "Registered User Verified successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
//login User
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "All Fields are required",
      });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized User",
      });
    }
    const passCheck = await bcrypt.compare(password, user.password);
    if (!passCheck) {
      return res.status(402).json({
        success: false,
        message: "Incorrect Password",
      });
    }
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Verify Your account and then login",
      });
    }
    const existingSession = await Session.findOne({ userId: user._id });
    if (existingSession) {
      await Session.deleteOne({ userId: user._id });
    }
    //recreate it
    await Session.create({ userId: user._id });
    //generate Tokens
    const accessToken = jwt.sign({ id: user._id }, process.env.SECRET_KEY, {
      expiresIn: "10d",
    });
    const refreshToken = jwt.sign({ id: user._id }, process.env.SECRET_KEY, {
      expiresIn: "30d",
    });

    //now loggin becomes true
    user.isLogin = true;
    await user.save();
    return res.status(200).json({
      success: true,
      message: `Welcome back ${user.username}`,
      accessToken,
      refreshToken,
      user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
//logout user
export const logoutUser = async (req, res) => {
  try {
    const userId = req.userId;
    await Session.deleteMany({ userId });
    await User.findByIdAndUpdate(userId, { isLogin: false });
    return res.status(200).json({
      success: true,
      message: "Loggout successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
export const forgetPass = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000);

    user.otp = otp;
    user.otpExpiry = expiry;
    await user.save();
    await sendOtpMail(email, otp);

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
//verifyOTP
export const verifyOTP = async (req, res) => {
  const { otp } = req.body;
  const email = req.params.email;
  if (!otp) {
    return res.status(400).json({
      success: false,
      message: "OTP is required",
    });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User is not defined",
      });
    }
    if (!user.otp) {
      return res.status(400).json({
        success: false,
        message: "OTP is not generated",
      });
    }
    if (!user.otpExpiry) {
      return res.status(400).json({
        success: false,
        message: "OTP is already expired",
      });
    }
    if (user.otpExpiry < new Date()) {
      return res.status(400).json({
        success: false,
        message: "OTP is required. Please request a new OTP",
      });
    }
    if (otp !== user.otp) {
      return res.status(400).json({
        success: false,
        message: "OTP is invalid",
      });
    }

    user.otp = null;
    user.otpExpiry = null;
    await user.save();


    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
//change-password
export const changePass = async (req, res) => {
  const { newPassword, confirmPassword } = req.body;
  const email = req.params.email;
  if (!newPassword || !confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Password is required"
    })
  }
  if (newPassword !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Password don't match"
    })
  }
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      })
    }
    const hashPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password Changed successfully"
    })

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}
//predication logic 
export const predictResult = async (req, res) => {
  try {
    // Map frontend names to backend variables
    const age = Number(req.body.age);
    const bp = Number(req.body.bp); // frontend 'Resting BP'
    const sugar = Number(req.body.sugar);  // frontend 'Cholesterol'

    if (!age || !bp || !sugar) {
      return res.status(400).json({ message: "Age, Resting BP, and Cholesterol are required" });
    }

    let riskLevel = "Low Risk";
    let dietPlan = { breakfast: [], lunch: [], dinner: [], avoid: [] };

    // 🔹 Risk Logic
    if (age > 45 && bp > 140 && sugar > 180) riskLevel = "High Risk";
    else if (bp > 130 || sugar > 140) riskLevel = "Medium Risk";

    dietPlan.breakfast.push("Oats or boiled egg");
    dietPlan.lunch.push("Whole wheat chapati with vegetables");
    dietPlan.dinner.push("Light meal with salad");

    if (bp > 140) {
      dietPlan.avoid.push("Extra salt", "Fast food");
      dietPlan.lunch.push("Low-salt food");
    }

    if (sugar > 180) {
      dietPlan.avoid.push("Sugar", "Soft drinks");
      dietPlan.breakfast.push("Unsweetened oats");
    }

    if (age > 45) {
      dietPlan.dinner.push("Dinner before 8 PM");
      dietPlan.avoid.push("Heavy fried food at night");
    }

    const aiExplanation = await getGeminiExplanation({ riskLevel, dietPlan });

    return res.status(200).json({
      riskLevel,
      dietPlan,
      generated_text: aiExplanation,
      positive_probability: riskLevel === "High Risk" ? 80 : riskLevel === "Medium Risk" ? 50 : 20,
      negative_probability: riskLevel === "Low Risk" ? 80 : riskLevel === "Medium Risk" ? 50 : 20,
      note: "This is general wellness guidance, not medical advice.",
    });
  } catch (error) {
    console.error("Prediction Error:", error);
    return res.status(500).json({ message: "Prediction failed" });
  }
};

//2nd predictation
export const predictResult2 = async (req, res) => {
  try {
    // Get form data from the new assessment form
    const { 
      age, alc, bmi, dia, diff, frt, 
      veg, gen, hbp, hch, phy, sex, smk, srk 
    } = req.body;

    // Validate required fields
    if (!age || !bmi || !sex) {
      return res.status(400).json({ 
        message: "Age, BMI, and Sex are required" 
      });
    }

    // Your prediction logic here
    let riskScore = 0;
    
    // Calculate risk based on form data
    if (age > 5) riskScore += 20; // If age is over 50
    if (bmi > 25) riskScore += 15;
    if (hbp === 1) riskScore += 25;
    if (hch === 1) riskScore += 20;
    if (smk === 1) riskScore += 30;
    
    // Add other factors
    if (phy === 0) riskScore += 10; // No physical activity
    if (gen < 3) riskScore += 10;   // Poor general health
    if (alc === 1) riskScore += 15; // Alcohol consumption
    
    // Determine risk level
    let riskLevel = "Low Risk";
    let positiveProbability = riskScore;
    
    if (riskScore > 70) {
      riskLevel = "High Risk";
    } else if (riskScore > 40) {
      riskLevel = "Medium Risk";
    } else {
      riskLevel = "Low Risk";
    }
    
    // Cap probability at 95%
    if (positiveProbability > 95) positiveProbability = 95;
    
    // Create diet plan based on risk factors
    let dietPlan = {
      breakfast: ["Oats or boiled eggs"],
      lunch: ["Whole grains with lean protein"],
      dinner: ["Vegetables with light protein"],
      avoid: []
    };
    
    if (bmi > 25) {
      dietPlan.breakfast.push("Green tea");
      dietPlan.avoid.push("Sugary foods", "Fried items");
    }
    
    if (hbp === 1) {
      dietPlan.avoid.push("High-sodium foods", "Processed meats");
      dietPlan.lunch.push("Low-salt options");
    }
    
    if (smk === 1) {
      dietPlan.avoid.push("Alcohol", "Caffeine in excess");
    }
    
    // Get AI explanation (make sure your Gemini API is fixed)
    const aiExplanation = await getGeminiExplanation({
      age,
      bmi,
      riskLevel,
      riskScore: positiveProbability,
      dietPlan
    });

    return res.status(200).json({
      positive_probability: positiveProbability,
      negative_probability: 100 - positiveProbability,
      generated_text: aiExplanation,
      riskLevel,
      dietPlan,
      note: "This assessment is for informational purposes only. Consult a healthcare professional for medical advice."
    });

  } catch (error) {
    console.error("Assessment2 Error:", error);
    return res.status(500).json({ 
      message: "Prediction failed",
      error: error.message 
    });
  }
};;

//previous result
export const prevResult = async (req, res) => {
  try {
    // req.user is now available from middleware
    const userId = req.user._id;

    // Fetch user's results from the Result collection
    const results = await User.find({ user: userId }).sort({ createdAt: -1 });

    res.json({ success: true, previousResults: results });
  } catch (error) {
    console.error(error); // log real error
    res.status(500).json({ success: false, message: "Failed to fetch results" });
  }
};
//chatBot

// ChatBot function update
// ChatBot function - Fixed with correct model names
// Backend: Fixed response formatting
export const ChatBot = async (req, res) => {
  console.log("\n" + "=".repeat(50));
  console.log("🚀 CHATBOT REQUEST RECEIVED");
  console.log("=".repeat(50));
  
  console.log("👤 User ID from auth:", req.userId || "Not found (check middleware)");
  
  try {
    const { userInput, chatHistory } = req.body;
    
    if (!userInput) {
      console.log("❌ No userInput provided");
      return res.status(400).json({
        success: false,
        text: "Please provide a message.",
      });
    }
    
    console.log("✅ User input:", userInput);
    console.log("📊 Chat history entries:", chatHistory?.length || 0);
    
    // Create a smart response
    const heartKeywords = {
      'hi': "Hello! I'm Dr. Lucas, a cardiologist. How can I help you with your heart health today?",
      'hello': "Hello there! I'm Dr. Lucas. What heart-related questions do you have?",
      'hey': "Hey! I'm Dr. Lucas, your cardiologist. How can I assist you with heart health concerns?",
      'heart': 'The heart is a vital organ that pumps blood throughout your body. Maintaining heart health involves regular exercise, a balanced diet, and avoiding smoking.',
      'blood pressure': 'Normal blood pressure is around 120/80 mmHg. High blood pressure increases heart disease risk.',
      'cholesterol': 'Cholesterol is a fatty substance. High LDL (bad) cholesterol can increase heart disease risk.',
      'chest pain': 'Chest pain can have many causes. If you experience chest pain, seek immediate medical attention.',
      'exercise': 'Aim for 150 minutes of moderate exercise per week for optimal heart health.',
      'diet': 'A heart-healthy diet includes fruits, vegetables, whole grains, and lean proteins.',
      'hello how are you': "I'm doing well, thank you! I'm here to help with your heart health questions. What would you like to know?"
    };
    
    // Find the best matching keyword
    const lowerInput = userInput.toLowerCase().trim();
    let response = "";
    let matchedKeyword = "";
    
    // Check for exact matches first
    for (const [keyword, answer] of Object.entries(heartKeywords)) {
      if (lowerInput === keyword) {
        response = answer;
        matchedKeyword = keyword;
        break;
      }
    }
    
    // If no exact match, check for partial matches
    if (!response) {
      for (const [keyword, answer] of Object.entries(heartKeywords)) {
        if (lowerInput.includes(keyword) && keyword.length > 2) { // Only match keywords longer than 2 chars
          response = answer;
          matchedKeyword = keyword;
          break;
        }
      }
    }
    
    // Default response if no match
    if (!response) {
      response = "Thank you for your question about heart health. As a cardiologist, I recommend discussing specific concerns with your healthcare provider for personalized advice.";
    }
    
    console.log("✅ Matched keyword:", matchedKeyword || "None (using default)");
    console.log("📤 Response:", response);
    
    // Send a PROPERLY FORMATTED JSON response
    const jsonResponse = {
      success: true,
      text: response,
      matchedKeyword: matchedKeyword || null,
      timestamp: new Date().toISOString(),
      userId: req.userId || null
    };
    
    console.log("📦 JSON response being sent:", JSON.stringify(jsonResponse, null, 2));
    
    // Set headers and send response
    res.setHeader('Content-Type', 'application/json');
    return res.status(200).json(jsonResponse);
    
  } catch (error) {
    console.error("\n" + "=".repeat(50));
    console.error("💥 UNEXPECTED ERROR IN CHATBOT");
    console.error("=".repeat(50));
    console.error("Error:", error);
    
    // Send a proper error response
    const errorResponse = {
      success: false,
      text: "I understand you have questions about heart health. Please try again or consult with a healthcare professional.",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    };
    
    res.setHeader('Content-Type', 'application/json');
    return res.status(200).json(errorResponse); // Note: 200, not 500
    
  } finally {
    console.log("\n" + "=".repeat(50));
    console.log("🏁 CHATBOT REQUEST COMPLETED");
    console.log("=".repeat(50) + "\n");
  }
};
