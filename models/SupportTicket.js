const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  sender: { type: String, enum: ["user", "admin"], required: true },
  text: { type: String, required: true },
  readByUser: { type: Boolean, default: false },
  readByAdmin: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const SupportTicketSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  userNickname: { type: String, required: true },
  userEmail: { type: String, default: "" },
  messages: [MessageSchema],
  status: { type: String, enum: ["open", "closed"], default: "open" },
  lastMessageAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("SupportTicket", SupportTicketSchema);
