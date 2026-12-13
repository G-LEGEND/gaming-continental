const express = require("express");
const router = express.Router();
const User = require("../models/User");
const History = require("../models/History");
const mongoose = require("mongoose");

// ✅ NEW DATABASE SCHEMA FOR THE NEW GAME
const RoyaleRoomSchema = new mongoose.Schema({
  roomCode: { type: String, required: true, unique: true },
  hostId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  stake: { type: Number, required: true },
  timeLimit: { type: Number, default: 10 },
  mapId: { type: Number, default: 1 }, // 1=Training, 2=Urban, 3=Christmas
  status: { type: String, enum: ["waiting", "active", "finished"], default: "waiting" },
  players: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    username: String,
    kills: { type: Number, default: 0 },
    isAlive: { type: Boolean, default: true },
    ready: { type: Boolean, default: false } // ✅ NEW: Ready status
  }],
  totalPot: { type: Number, default: 0 },
  winnerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
});

const RoyaleRoom = mongoose.models.RoyaleRoom || mongoose.model("RoyaleRoom", RoyaleRoomSchema);

// 1. CREATE ROOM
router.post("/create", async (req, res) => {
  try {
    const { userId, stake, timeLimit, mapId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.balance < stake) return res.status(400).json({ error: "Insufficient balance" });

    // Deduct stake
    user.balance -= stake;
    await user.save();

    const roomCode = Math.random().toString(36).substring(2, 7).toUpperCase();
    const room = await RoyaleRoom.create({
      roomCode,
      hostId: userId,
      stake,
      timeLimit: timeLimit || 10,
      mapId: mapId || 1,
      totalPot: stake,
      startedAt: null, // ✅ Don't start the timer yet
      endsAt: null,
      players: [{ userId, username: user.nickname, kills: 0, isAlive: true }]
    });

    // Log to history
    await History.create({
      userId: user._id,
      type: "multiplayer_match",
      amount: -stake,
      description: `Multiplayer Room Created (Room: ${roomCode})`,
      status: "completed",
      transactionId: room._id.toString()
    });

    res.json({ message: "Room created", room, newBalance: user.balance });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// 2. JOIN ROOM
router.post("/join", async (req, res) => {
  try {
    const { userId, roomCode } = req.body;
    const user = await User.findById(userId);
    const room = await RoyaleRoom.findOne({ roomCode, status: "waiting" });

    if (!room) return res.status(404).json({ error: "Room not found or already started" });
    if (user.balance < room.stake) return res.status(400).json({ error: "Insufficient balance" });

    // Deduct stake
    user.balance -= room.stake;
    await user.save();

    room.players.push({ userId, username: user.nickname, kills: 0, isAlive: true });
    room.totalPot += room.stake;
    await room.save();

    // Log to history
    await History.create({
      userId: user._id,
      type: "multiplayer_match",
      amount: -room.stake,
      description: `Joined Multiplayer Room (Room: ${roomCode})`,
      status: "completed",
      transactionId: room._id.toString()
    });

    res.json({ message: "Joined room", room, newBalance: user.balance });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
});


// 2.5 START GAME (Change status to active)
router.post("/start/:roomCode", async (req, res) => {
  try {
    const room = await RoyaleRoom.findOne({ roomCode: req.params.roomCode, status: "waiting" });
    if (!room) return res.status(404).json({ error: "Room not found or already started" });

    room.status = "active";
    room.startedAt = new Date();
    room.endsAt = new Date(Date.now() + room.timeLimit * 60 * 1000); // ✅ Timer starts NOW
    await room.save();
    res.json({ message: "Room started", room });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// 3. REPORT A KILL
router.post("/kill/:roomCode", async (req, res) => {
  try {
    const { killerUsername } = req.body;
    const room = await RoyaleRoom.findOne({ roomCode: req.params.roomCode });
    if (!room) return res.status(404).json({ error: "Room not found" });

    const killer = room.players.find(p => p.username === killerUsername);
    if (!killer) return res.status(404).json({ error: "Killer not in room" });

    killer.kills = (killer.kills || 0) + 1;
    await room.save();

    res.json({ message: "Kill recorded", kills: killer.kills });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// 4. END GAME & PAYOUT
router.post("/end/:roomCode", async (req, res) => {
  try {
    // ✅ Atomic update: Only process if the room is currently "active"
    const room = await RoyaleRoom.findOneAndUpdate(
        { roomCode: req.params.roomCode, status: "active" },
        { status: "finished" },
        { new: true }
    );

    // ✅ If the room is already finished (second request), return the exact payouts from the DB
    if (!room) {
        const existingRoom = await RoyaleRoom.findOne({ roomCode: req.params.roomCode });
        if (existingRoom && existingRoom.status === "finished") {
            // ✅ Recalculate the payouts based on the final state (works for both players)
            const payouts = [];
            const houseFee = existingRoom.totalPot * 0.10;
            const prizePool = existingRoom.totalPot - houseFee;
            const sorted = [...existingRoom.players].sort((a, b) => b.kills - a.kills);
            const first = sorted[0];
            const second = sorted[1];

            if (first && second && first.kills === second.kills) {
                for (const p of existingRoom.players) payouts.push({ userId: p.userId, amount: existingRoom.stake, position: "refund" });
            } else if (existingRoom.players.length <= 3) {
                if (first) payouts.push({ userId: first.userId, amount: prizePool, position: "1st" });
            } else {
                if (first) payouts.push({ userId: first.userId, amount: prizePool * 0.75, position: "1st" });
                if (second) payouts.push({ userId: second.userId, amount: prizePool * 0.20, position: "2nd" });
            }
            // ✅ Return the SAME response the first player got
            return res.json({ message: "Game already settled", payouts, room: existingRoom });
        }
        return res.status(404).json({ error: "Room not found" });
    }

    const houseFee = room.totalPot * 0.10;
    const prizePool = room.totalPot - houseFee;
    let payouts = [];

    // Sort players by kills
    const sorted = [...room.players].sort((a, b) => b.kills - a.kills);
    const first = sorted[0];
    const second = sorted[1];

    // 1. CHECK FOR DRAW (Top 2 players have the exact same kills)
    if (first && second && first.kills === second.kills) {
      // ✅ REFUND EVERYONE
      for (const p of room.players) {
        await User.findByIdAndUpdate(p.userId, { $inc: { balance: room.stake } });
        payouts.push({ userId: p.userId, amount: room.stake, position: "refund" });
      }
      room.winnerId = null;
    } 
    // 2. CHECK IF ONLY 2 OR 3 PLAYERS JOINED
    else if (room.players.length <= 3) {
      // ✅ WINNER TAKES ALL
      if (first) {
        await User.findByIdAndUpdate(first.userId, { $inc: { balance: prizePool } });
        room.winnerId = first.userId;
        payouts.push({ userId: first.userId, amount: prizePool, position: "1st" });
      }
    } 
    // 3. 4 OR MORE PLAYERS
    else {
      // ✅ 1ST GETS 75%, 2ND GETS 20%
      if (first) {
        const firstPrize = prizePool * 0.75;
        await User.findByIdAndUpdate(first.userId, { $inc: { balance: firstPrize } });
        payouts.push({ userId: first.userId, amount: firstPrize, position: "1st" });
        room.winnerId = first.userId;
      }
      if (second) {
        const secondPrize = prizePool * 0.20;
        await User.findByIdAndUpdate(second.userId, { $inc: { balance: secondPrize } });
        payouts.push({ userId: second.userId, amount: secondPrize, position: "2nd" });
      }
    }

    await room.save();
    
    // Log payouts to history for all winners
    for (const payout of payouts) {
      await History.create({
        userId: payout.userId,
        type: "multiplayer_match",
        amount: payout.amount,
        description: `Multiplayer Match Payout (Position: ${payout.position})`,
        status: "won",
        transactionId: room._id.toString()
      });
    }

    res.json({ message: "Game settled", payouts, room });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
});


// 5. TOGGLE READY STATUS
router.post("/ready", async (req, res) => {
  try {
    const { userId, roomCode } = req.body;
    const room = await RoyaleRoom.findOne({ roomCode, status: "waiting" });
    if (!room) return res.status(404).json({ error: "Room not found" });

    const player = room.players.find(p => String(p.userId) === String(userId));
    if (!player) return res.status(404).json({ error: "Player not in room" });

    player.ready = !player.ready;
    await room.save();
    
    res.json({ message: "Ready status toggled", room });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// 6. KICK PLAYER
router.post("/kick", async (req, res) => {
  try {
    const { hostId, userIdToKick, roomCode } = req.body;
    const room = await RoyaleRoom.findOne({ roomCode, status: "waiting" });
    if (!room) return res.status(404).json({ error: "Room not found" });
    if (String(room.hostId) !== String(hostId)) return res.status(403).json({ error: "Only host can kick" });

    room.players = room.players.filter(p => String(p.userId) !== String(userIdToKick));
    await room.save();
    
    res.json({ message: "Player kicked", room });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// 7. GET ROOM DETAILS
router.get("/room/:roomCode", async (req, res) => {
  try {
    const room = await RoyaleRoom.findOne({ roomCode: req.params.roomCode });
    if (!room) return res.status(404).json({ error: "Room not found" });
    res.json({ room });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});


// 8. LEAVE ROOM & REFUND
router.post("/leave", async (req, res) => {
  try {
    const { userId, roomCode } = req.body;
    
    const room = await RoyaleRoom.findOne({ roomCode, status: "waiting" });
    if (!room) return res.status(404).json({ error: "Room not found or already started" });

    const playerIndex = room.players.findIndex(p => String(p.userId) === String(userId));
    if (playerIndex === -1) return res.status(404).json({ error: "Player not in room" });

    const player = room.players[playerIndex];

    // Refund the stake
    await User.findByIdAndUpdate(userId, { $inc: { balance: room.stake } });

    // Remove player from room
    room.players.splice(playerIndex, 1);
    room.totalPot -= room.stake;

    // If room is now empty, delete it
    if (room.players.length === 0) {
      await RoyaleRoom.deleteOne({ roomCode });
      return res.json({ message: "Room deleted, stake refunded" });
    }

    // If the host left, assign a new host
    if (String(room.hostId) === String(userId)) {
      room.hostId = room.players[0].userId;
    }

    await room.save();
    res.json({ message: "Left room, stake refunded", room });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

module.exports = router;


