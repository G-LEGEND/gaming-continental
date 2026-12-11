import re

with open("routes/mini.js", "r") as f:
    c = f.read()

# Match the entire FFA block
pattern = re.compile(
    r"// ===== PvP FFA \(3 to 14 players\) =====[\s\S]*?\n    \}\n\n    room\.status = \"finished\";",
    re.DOTALL
)
match = pattern.search(c)

if not match:
    print("COULD NOT FIND FFA block")
else:
    new_block = '''// ===== PvP FFA (3 to 14 players) =====
    else if (room.mode === "pvp" && room.teamSize === 0) {
      const sorted = room.players
        .filter(p => !p.isBot && p.userId)
        .sort((a, b) => (b.kills || 0) - (a.kills || 0));

      const totalPlayers = sorted.length;
      const first = sorted[0];
      const second = sorted[1];
      const third = sorted[2];

      // ✅ TIE CHECK — if ANY two players have the same highest kills, refund EVERYONE
      const isDraw = (first && second && first.kills === second.kills);

      if (isDraw) {
        // Refund EVERY player their exact stake, house gets 0
        for (const p of sorted) {
          if (p.userId) {
            await User.findByIdAndUpdate(p.userId, { $inc: { balance: Number(room.stake) } });
            payouts.push({ userId: p.userId, amount: Number(room.stake), position: "tie_refund" });
          }
        }
        room.winningTeam = 0;
        console.log(`🤝 FFA ${room.roomCode}: FULL TIE — refunded everyone`);
      } else {
        // ✅ CLEAR WINNER — distribute prize pool

        // FFA 3: Winner takes all (100% of prizePool)
        if (totalPlayers === 3) {
          if (first && first.userId) {
            await User.findByIdAndUpdate(first.userId, { $inc: { balance: prizePool } });
            payouts.push({ userId: first.userId, amount: prizePool, position: "1st", kills: first.kills });
          }
          room.winningTeam = first.team || 1;
          console.log(`🏆 FFA 3 ${room.roomCode}: ${first.username} wins ${prizePool}`);
        }
        // FFA 4-14: 60 / 25 / 10 split
        else {
          if (first && first.userId) {
            const amt = prizePool * 0.60;
            await User.findByIdAndUpdate(first.userId, { $inc: { balance: amt } });
            payouts.push({ userId: first.userId, amount: amt, position: "1st", kills: first.kills });
          }
          if (second && second.userId) {
            const amt = prizePool * 0.25;
            await User.findByIdAndUpdate(second.userId, { $inc: { balance: amt } });
            payouts.push({ userId: second.userId, amount: amt, position: "2nd", kills: second.kills });
          }
          if (third && third.userId) {
            const amt = prizePool * 0.10;
            await User.findByIdAndUpdate(third.userId, { $inc: { balance: amt } });
            payouts.push({ userId: third.userId, amount: amt, position: "3rd", kills: third.kills });
          }
          room.winningTeam = first.team || 1;
          console.log(`🏆 FFA ${totalPlayers} ${room.roomCode}: ${first.username} wins 60%`);
        }
      }
    }

    room.status = "finished";'''

    c = c[:match.start()] + new_block + c[match.end():]
    with open("routes/mini.js", "w") as f:
        f.write(c)
    print("DONE — FFA payout block rewritten")
