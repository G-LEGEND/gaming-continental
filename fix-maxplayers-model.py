with open("models/MiniRoom.js", "r") as f:
    c = f.read()

# Add maxPlayers field if not present
if "maxPlayers" not in c:
    # Find "teamSize:" line and add after it
    old = "  teamSize: { type: Number, default: 1 },"
    new = "  teamSize: { type: Number, default: 1 },\n  maxPlayers: { type: Number, default: 2 },"
    if old in c:
        c = c.replace(old, new)
        with open("models/MiniRoom.js", "w") as f:
            f.write(c)
        print("DONE — added maxPlayers to MiniRoom schema")
    else:
        print("COULD NOT FIND teamSize line in schema")
else:
    print("ALREADY HAS maxPlayers")
