const express = require("express");
const router = express.Router();
const SupportTicket = require("../models/SupportTicket");
const User = require("../models/User");

// ==========================
// USER ROUTES
// ==========================

// Get my ticket + my messages
router.get("/my-ticket/:userId", async (req, res) => {
  try {
    const ticket = await SupportTicket.findOne({ userId: req.params.userId });
    if (!ticket) {
      return res.json({ ticket: null, messages: [] });
    }
    // Mark admin messages as read by the user
    ticket.messages.forEach(m => {
      if (m.sender === "admin") m.readByUser = true;
    });
    await ticket.save();
    res.json({ ticket, messages: ticket.messages });
  } catch (err) {
    console.error("Get ticket error:", err);
    res.status(500).json({ error: "Failed to load ticket" });
  }
});

// User sends a message (creates the ticket if none exists)
router.post("/send", async (req, res) => {
  try {
    const { userId, text } = req.body;
    if (!userId || !text || !text.trim()) {
      return res.status(400).json({ error: "Missing userId or text" });
    }
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    let ticket = await SupportTicket.findOne({ userId });
    if (!ticket) {
      ticket = await SupportTicket.create({
        userId,
        userNickname: user.nickname,
        userEmail: user.email || "",
        messages: [],
        status: "open"
      });
    }

    if (ticket.status === "closed") {
      // Reopen if user sends a new message after closing
      ticket.status = "open";
    }

    const msg = {
      sender: "user",
      text: text.trim(),
      readByUser: true,
      readByAdmin: false
    };
    ticket.messages.push(msg);
    ticket.lastMessageAt = new Date();
    await ticket.save();

    // Socket.IO — notify admin panel in real-time
    const io = req.app.get("io");
    if (io) {
      io.to("admin-room").emit("support:new-message", {
        ticketId: ticket._id,
        userId,
        userNickname: user.nickname,
        message: msg
      });
    }

    res.json({ message: "Sent", ticketId: ticket._id, msg });
  } catch (err) {
    console.error("Send message error:", err);
    res.status(500).json({ error: "Failed to send message" });
  }
});

// ==========================
// ADMIN ROUTES
// ==========================

// Admin: list all tickets
router.post("/admin/all", async (req, res) => {
  try {
    const tickets = await SupportTicket.find().sort({ lastMessageAt: -1 });
    res.json(tickets);
  } catch (err) {
    console.error("List tickets error:", err);
    res.status(500).json({ error: "Failed to load tickets" });
  }
});

// Admin: reply to a ticket
router.post("/admin/reply/:ticketId", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Missing text" });
    }
    const ticket = await SupportTicket.findById(req.params.ticketId);
    if (!ticket) return res.status(404).json({ error: "Ticket not found" });

    const msg = {
      sender: "admin",
      text: text.trim(),
      readByUser: false,
      readByAdmin: true
    };
    ticket.messages.push(msg);
    ticket.lastMessageAt = new Date();
    if (ticket.status === "closed") ticket.status = "open";
    await ticket.save();

    // Socket.IO — notify the user in real-time
    const io = req.app.get("io");
    if (io) {
      io.to("user-" + ticket.userId.toString()).emit("support:new-message", {
        ticketId: ticket._id,
        message: msg
      });
    }

    res.json({ message: "Reply sent", msg });
  } catch (err) {
    console.error("Reply error:", err);
    res.status(500).json({ error: "Failed to send reply" });
  }
});

// Admin: mark ticket read
router.post("/admin/read/:ticketId", async (req, res) => {
  try {
    const ticket = await SupportTicket.findById(req.params.ticketId);
    if (!ticket) return res.status(404).json({ error: "Ticket not found" });
    ticket.messages.forEach(m => {
      if (m.sender === "user") m.readByAdmin = true;
    });
    await ticket.save();
    res.json({ message: "Marked as read" });
  } catch (err) {
    res.status(500).json({ error: "Failed to mark as read" });
  }
});

// Admin: close ticket
router.post("/admin/close/:ticketId", async (req, res) => {
  try {
    const ticket = await SupportTicket.findById(req.params.ticketId);
    if (!ticket) return res.status(404).json({ error: "Ticket not found" });
    ticket.status = "closed";
    await ticket.save();

    // Socket.IO — notify the user
    const io = req.app.get("io");
    if (io) {
      io.to("user-" + ticket.userId.toString()).emit("support:closed", {
        ticketId: ticket._id
      });
    }

    res.json({ message: "Ticket closed" });
  } catch (err) {
    res.status(500).json({ error: "Failed to close ticket" });
  }
});

module.exports = router;
