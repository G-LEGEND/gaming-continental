with open("routes/mini.js", "r") as f:
    c = f.read()

old = """      // ✅ 5-second buffer for clock drift between client and server
      const timeUp = room.endsAt && Date.now() >= new Date(room.endsAt).getTime() - 5000;
      const killsRequired = requiredKills(room.timeLimit);
      const stillAlive = player.isAlive !== false;
      won = timeUp && stillAlive && (player.kills || 0) >= killsRequired;"""

new = """      // ✅ 5-second buffer for clock drift between client and server
      const timeUp = room.endsAt && Date.now() >= new Date(room.endsAt).getTime() - 5000;
      const killsRequired = requiredKills(room.timeLimit);
      const stillAlive = player.isAlive !== false;
      won = timeUp && stillAlive && (player.kills || 0) >= killsRequired;
      
      console.log("===== SOLO END DEBUG =====");
      console.log("Room:", room.roomCode);
      console.log("endsAt:", room.endsAt);
      console.log("Now:", new Date());
      console.log("TimeUp:", timeUp);
      console.log("stillAlive:", stillAlive);
      console.log("kills:", player.kills, "required:", killsRequired);
      console.log("won:", won);
      console.log("===== END DEBUG =====");"""

if old in c:
    c = c.replace(old, new)
    with open("routes/mini.js", "w") as f:
        f.write(c)
    print("DONE — added debug logs to /end")
else:
    print("COULD NOT FIND /end block")
