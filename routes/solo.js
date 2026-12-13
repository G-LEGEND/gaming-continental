const express = require("express");
const router = express.Router();
const User = require("../models/User");
const History = require("../models/History");

const activeSoloMatches = new Map();

// 1. START MATCH
router.post("/start", async (req, res) => {
  try {
    const { userId, stake, useBoost } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const stakeAmount = parseInt(stake);
    const boostCost = useBoost ? stakeAmount : 0;
    const totalCost = stakeAmount + boostCost;

    if (user.balance < totalCost) {
      return res.status(400).json({ error: "Insufficient balance" });
    }

    user.balance -= totalCost;
    await user.save();

    const matchId = Math.random().toString(36).substring(2, 15);
    
    activeSoloMatches.set(matchId, {
      userId: user._id.toString(),
      stake: stakeAmount,
      useBoost,
      kills: 0,
      matchBalance: 0, 
      respawnCost: Math.round(stakeAmount * 0.25),
      respawnsLeft: 3, // ✅ Added 3 respawn limit
      isDead: false
    });

    // Log to history
    await History.create({
      userId: user._id,
      type: "solo_match",
      amount: -totalCost,
      description: `Kill & Earn Match Entry (Stake: ₦${stakeAmount}, Boost: ₦${boostCost})`,
      status: "completed",
      transactionId: matchId
    });

    res.json({ success: true, matchId, matchBalance: 0, newAccountBalance: user.balance });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// 2. RECORD KILL
router.post("/kill", async (req, res) => {
  const { matchId } = req.body;
  const match = activeSoloMatches.get(matchId);
  if (!match) return res.status(404).json({ error: "Match not found" });

  match.kills += 1;
  const killEarning = match.stake * 0.20;
  match.matchBalance += killEarning; 

  res.json({ success: true, kills: match.kills, matchBalance: match.matchBalance });
});

// 3. RESPAWN
router.post("/respawn", async (req, res) => {
  const { matchId } = req.body;
  const match = activeSoloMatches.get(matchId);
  if (!match) return res.status(404).json({ error: "Match not found" });

  // ✅ Check if they have respawns left
  if (match.respawnsLeft <= 0) {
    return res.status(400).json({ error: "No respawns left! You must cash out." });
  }

  if (match.matchBalance < match.respawnCost) {
    return res.status(400).json({ error: `Not enough match balance. Need ₦${match.respawnCost}, have ₦${match.matchBalance.toFixed(2)}` });
  }

  match.matchBalance -= match.respawnCost;
  match.respawnsLeft -= 1; // ✅ Deduct one respawn
  match.isDead = false;

  res.json({ success: true, matchBalance: match.matchBalance, respawnsLeft: match.respawnsLeft });
});

// 4. END MATCH & PAYOUT
router.post("/end", async (req, res) => {
  try {
    const { matchId } = req.body;
    const match = activeSoloMatches.get(matchId);
    if (!match) return res.status(404).json({ error: "Match not found" });

    const finalPayout = match.matchBalance;

    const user = await User.findById(match.userId);
    if (user) {
      user.balance += finalPayout;
      await user.save();
    }

    activeSoloMatches.delete(matchId);
    // Log to history
    await History.create({
      userId: user._id,
      type: "solo_match",
      amount: finalPayout,
      description: `Kill & Earn Match Payout (${match.kills} Kills)`,
      status: finalPayout > 0 ? "won" : "lost",
      transactionId: matchId
    });

    res.json({ success: true, finalPayout, newAccountBalance: user.balance });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
