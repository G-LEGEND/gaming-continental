with open("public/mini-ffa.html", "r") as f:
    c = f.read()

old = """if (!res.ok || (data.error && data.error.includes("settled"))) {
                const roomRes = await fetch(`${API_BASE}/mini/room/${roomCode}`);
                const roomData = await roomRes.json();
                if (roomData && roomData.room) {
                    const room = roomData.room;
                    const houseFee = room.totalPot * 0.10;
                    const prizePool = room.totalPot - houseFee;
                    const payouts = [];
                    if (room.winningTeam === 0) {
                        room.players.forEach(p => {
                            if (!p.isBot) payouts.push({ userId: p.userId, amount: room.stake, position: "tie_refund" });
                        });
                    } else {
                        room.players.forEach(p => {
                            if (!p.isBot && p.team === room.winningTeam) {
                                payouts.push({ userId: p.userId, amount: prizePool / (room.teamSize || 1), position: "winner" });
                            }
                        });
                    }
                    const leaderboard = room.players
                        .filter(p => !p.isBot)
                        .sort((a, b) => (b.kills || 0) - (a.kills || 0))
                        .map(p => ({ username: p.username, team: p.team, kills: p.kills || 0 }));
                    data = { payouts, leaderboard };
                }
            }"""

new = """if (!res.ok || (data.error && data.error.includes("settled"))) {
                const roomRes = await fetch(`${API_BASE}/mini/room/${roomCode}`);
                const roomData = await roomRes.json();
                if (roomData && roomData.room) {
                    const room = roomData.room;
                    // ✅ Use payouts stored on the room by the first caller
                    const payouts = room.payouts || [];
                    const leaderboard = room.players
                        .filter(p => !p.isBot)
                        .sort((a, b) => (b.kills || 0) - (a.kills || 0))
                        .map(p => ({ username: p.username, team: p.team, kills: p.kills || 0 }));
                    data = { payouts, leaderboard, winningTeam: room.winningTeam };
                }
            }"""

if old in c:
    c = c.replace(old, new)
    print("DONE — mini-ffa.html now reads room.payouts")
elif "room.payouts || []" in c:
    print("ALREADY reads room.payouts")
else:
    print("COULD NOT FIND fallback block — showing snippet:")
    idx = c.find("settled")
    if idx >= 0:
        print(c[max(0, idx-300):idx+600])

with open("public/mini-ffa.html", "w") as f:
    f.write(c)
