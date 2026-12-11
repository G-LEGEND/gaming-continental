with open("routes/mini.js", "r") as f:
    c = f.read()

# Fix the /join route to use room.maxPlayers instead of hardcoded 14
old = """    const maxPlayers = room.teamSize === 0 ? 14 : (room.teamSize * 2);
    if (room.players.length >= maxPlayers) return res.status(400).json({ error: "Room is full" });"""

new = """    const maxPlayers = room.maxPlayers || (room.teamSize === 0 ? 14 : (room.teamSize * 2));
    if (room.players.length >= maxPlayers) return res.status(400).json({ error: "Room is full" });"""

if old not in c:
    print("COULD NOT FIND maxPlayers check")
else:
    c = c.replace(old, new)
    with open("routes/mini.js", "w") as f:
        f.write(c)
    print("DONE — /join now uses room.maxPlayers")
