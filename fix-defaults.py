with open("public/mini-lobby.html", "r") as f:
    c = f.read()

old = """  let selectedHostMode = "pvp";
  let selectedHostTeam = 1;
  document.querySelectorAll("#hostModes .mode-opt").forEach(el => {"""

new = """  let selectedHostMode = "pvp";
  let selectedHostTeam = 1;
  let selectedMaxPlayers = 2;
  document.querySelectorAll("#hostModes .mode-opt").forEach(el => {"""

if old in c:
    c = c.replace(old, new)
    with open("public/mini-lobby.html", "w") as f:
        f.write(c)
    print("DONE — set defaults")
else:
    print("COULD NOT FIND defaults")
