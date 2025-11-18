// src/utils/email.js
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// ⚠️ Disable TLS check only in dev — do NOT use this in production!
if (process.env.NODE_ENV !== "production") {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
}

// 🔹 Generate a simple verification token
export const generateVerificationToken = (email) => {
  return Buffer.from(`${email}-${Date.now()}`).toString("hex");
};

// 🔹 Send verification email
export const sendVerificationEmail = async (email, verificationToken, username) => {
  try {
    console.log(`📧 Sending verification email to: ${email}`);

    // ✅ Create transporter using Gmail
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL,    // your Gmail address
        pass: process.env.APP_PASS, // your Gmail App Password (not normal password)
      },
    });

    // Optional: verify connection
    await transporter.verify();
    console.log("✅ Mail server is ready to take messages");

    // 🔗 Frontend verification URL
    const verificationLink = `${process.env.FRONTEND_URL}/verify/${verificationToken}`;

    // ✉️ Email content
    const mailOptions = {
      from: `"Realtime Edify" <${process.env.EMAIL}>`,
      to: email,
      subject: "Verify your email - Realtime Edify",
      html: `
        <h2>Hello ${username},</h2>
        <p>Thanks for registering! Please verify your email by clicking the link below:</p>
        <a href="${verificationLink}" target="_blank">${verificationLink}</a>
        <p>If you didn’t request this, you can safely ignore this message.</p>
      `,
    };

    // Send the mail
    const info = await transporter.sendMail(mailOptions);
    console.log("📩 Verification email sent:", info.response);

    return true;
  } catch (error) {
    console.error("❌ Error sending verification email:", error.message);
    return false;
  }
};
