import nodemailer from "nodemailer";
import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import handlebars from "handlebars";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const verifyEmail = async (token, email) => {
  try {
    console.log("📨 Sending verification email...");

    const emailTemplate = fs.readFileSync(
      path.join(__dirname, "templete.hbs"),
      "utf-8"
    );

    const template = handlebars.compile(emailTemplate);
    const htmlToSend = template({
      token: encodeURIComponent(token),
    });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    const mailConfiguration = {
      from: process.env.MAIL_USER,
      to: email,
      subject: "Email Verification",
      html: htmlToSend,
    };

    // ✅ IMPORTANT: await sendMail
    const info = await transporter.sendMail(mailConfiguration);

    console.log("✅ Email sent successfully:", info.response);
    return true;
  } catch (error) {
    console.error("❌ Email sending failed:", error.message);
    throw error; // 🔥 THIS MAKES FRONTEND KNOW THE TRUTH
  }
};
