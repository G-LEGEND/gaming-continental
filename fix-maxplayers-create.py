with open("routes/mini.js", "r") as f:
    c = f.read()

# Update the /create route to accept maxPlayers
old = """router.post("/create", async (req, res) => {
  try {
    const { userId, mode, teamSize, stake, timeLimit, mapId } = req.body;"""

new = """router.post("/create", async (req, res) => {
  try {
    const { userId, mode, teamSize, stake, timeLimit, mapId, maxPlayers } = req.body;"""

c = c.replace(old, new)

# Store maxPlayers in the room
old2 = """    const room = await MiniRoom.create({
      roomCode, hostId: userId, mode, teamSize, stake, timeLimit,"""

new2 = """    const room = await MiniRoom.create({
      roomCode, hostId: userId, mode, teamSize, stake, timeLimit,
      maxPlayers: Number(maxPlayers) || (teamSize === 0 ? 14 : (teamSize * 2)),"""

c = c.replace(old2, new2)

with open("routes/mini.js", "w") as f:
    f.write(c)
print("DONE — /create now accepts maxPlayers")
