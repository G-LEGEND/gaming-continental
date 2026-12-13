const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");
const User = require("../models/User");

// Store OTPs temporarily in memory
const otpStore = new Map();

// Configure Zoho Transporter
const transporter = nodemailer.createTransport({
  host: "smtp.zoho.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.ZOHO_EMAIL, // Your Zoho email address
    pass: process.env.ZOHO_PASSWORD // Your Zoho App Password
  }
});

// 1. SEND OTP
router.post("/send", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore.set(email, { code: otp, expires: Date.now() + 5 * 60 * 1000 });

    await transporter.sendMail({
      from: '"Gaming Continental" <' + process.env.ZOHO_EMAIL + '>',
      to: email,
      subject: "Your Login OTP Code",
      html: `<div style="font-family: Arial, sans-serif; text-align: center; padding: 20px;">
               <h2 style="color: #4f46e5;">Gaming Continental</h2>
               <p>Your login code is:</p>
               <h1 style="font-size: 40px; letter-spacing: 5px; color: #22c55e;">${otp}</h1>
               <p>This code expires in 5 minutes. Do not share it with anyone.</p>
             </div>`
    });

    res.json({ success: true, message: "OTP sent to your email" });
  } catch (err) {
    console.error("Email error:", err);
    res.status(500).json({ error: "Failed to send OTP" });
  }
});

// 2. VERIFY OTP
router.post("/verify", async (req, res) => {
  const { email, otp } = req.body;
  const storedData = otpStore.get(email);

  if (!storedData) return res.status(400).json({ error: "No OTP requested" });
  if (Date.now() > storedData.expires) {
    otpStore.delete(email);
    return res.status(400).json({ error: "OTP expired" });
  }

  if (storedData.code === otp) {
    otpStore.delete(email);
    
    // ✅ Mark user as verified in the database
    await User.findOneAndUpdate({ email }, { isVerified: true });
    
    res.json({ success: true, message: "OTP verified" });
  } else {
    res.status(400).json({ error: "Invalid OTP" });
  }
});

module.exports = router;
