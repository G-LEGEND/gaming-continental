with open("public/mini-lobby.html", "r") as f:
    c = f.read()

# 1. Update the mode selection handler to also capture maxPlayers
old_handler = """  let selectedHostMode = "pvp";
  let selectedHostTeam = 1;
  document.querySelectorAll("#hostModes .mode-opt").forEach(el => {
    el.addEventListener("click", () => {
      document.querySelectorAll("#hostModes .mode-opt").forEach(o => o.classList.remove("active"));
      el.classList.add("active");
      selectedHostMode = el.dataset.mode;
      selectedHostTeam = parseInt(el.dataset.team);
    });
  });"""

new_handler = """  let selectedHostMode = "pvp";
  let selectedHostTeam = 1;
  let selectedMaxPlayers = 14;
  document.querySelectorAll("#hostModes .mode-opt").forEach(el => {
    el.addEventListener("click", () => {
      document.querySelectorAll("#hostModes .mode-opt").forEach(o => o.classList.remove("active"));
      el.classList.add("active");
      selectedHostMode = el.dataset.mode;
      selectedHostTeam = parseInt(el.dataset.team) || 0;
      selectedMaxPlayers = parseInt(el.dataset.maxplayers) || (selectedHostTeam === 0 ? 14 : (selectedHostTeam * 2));
    });
  });"""

if old_handler not in c:
    print("COULD NOT FIND mode handler")
else:
    c = c.replace(old_handler, new_handler)
    print("DONE — handler captures maxPlayers")

# 2. Update createRoom() to send maxPlayers
old_create = """        body: JSON.stringify({
          userId, mode: selectedHostMode, teamSize: selectedHostTeam, stake, timeLimit
        })"""

new_create = """        body: JSON.stringify({
          userId,
          mode: selectedHostMode,
          teamSize: selectedHostTeam,
          stake,
          timeLimit,
          maxPlayers: selectedMaxPlayers
        })"""

if old_create in c:
    c = c.replace(old_create, new_create)
    print("DONE — createRoom sends maxPlayers")
else:
    print("COULD NOT FIND createRoom body — trying alt layout")
    # Try alternative
    old_alt = """        body: JSON.stringify({
          userId, mode: selectedHostMode, teamSize: selectedHostTeam, stake, timeLimit, mapId
        })"""
    if old_alt in c:
        c = c.replace(old_alt, new_create)
        print("DONE — createRoom sends maxPlayers (with mapId)")

# 3. Update pollRoom() to use room.maxPlayers for max display
old_poll = """        let maxPlayers = 2; // default 1v1
        if (currentRoom.teamSize === 0) maxPlayers = 14;
        else maxPlayers = currentRoom.teamSize * 2;"""

new_poll = """        let maxPlayers = currentRoom.maxPlayers || 2;
        if (!currentRoom.maxPlayers) {
          if (currentRoom.teamSize === 0) maxPlayers = 14;
          else maxPlayers = currentRoom.teamSize * 2;
        }"""

if old_poll in c:
    c = c.replace(old_poll, new_poll)
    print("DONE — pollRoom uses room.maxPlayers")

# 4. Update updatePlayerList() to use room.maxPlayers
old_list = """    let maxPlayers = 2;
    if (currentRoom.teamSize === 0) maxPlayers = 14;
    else maxPlayers = currentRoom.teamSize * 2;"""

new_list = """    let maxPlayers = currentRoom.maxPlayers || 2;
    if (!currentRoom.maxPlayers) {
      if (currentRoom.teamSize === 0) maxPlayers = 14;
      else maxPlayers = currentRoom.teamSize * 2;
    }"""

if old_list in c:
    c = c.replace(old_list, new_list)
    print("DONE — updatePlayerList uses room.maxPlayers")

with open("public/mini-lobby.html", "w") as f:
    f.write(c)
