with open("public/mini-lobby.html", "r") as f:
    c = f.read()

# Fix the pollRoom override — use room.maxPlayers FIRST, ignore teamSize
old = """        let maxPlayers = currentRoom.teamSize === 0 ? 14 : currentRoom.teamSize * 2;
        if (currentRoom.players.length >= maxPlayers) {"""

new = """        let maxPlayers = currentRoom.maxPlayers || (currentRoom.teamSize === 0 ? 14 : currentRoom.teamSize * 2);
        if (currentRoom.players.length >= maxPlayers) {"""

if old in c:
    c = c.replace(old, new)
    with open("public/mini-lobby.html", "w") as f:
        f.write(c)
    print("DONE — pollRoom uses maxPlayers first")
else:
    print("COULD NOT FIND pollRoom maxPlayers line")
