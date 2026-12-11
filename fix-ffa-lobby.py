with open("public/mini-lobby.html", "r") as f:
    c = f.read()

old = """      <div class="mode-grid" id="hostModes">
          <div class="mode-opt active" data-mode="pvp" data-team="1">1v1 Duel</div>
          <div class="mode-opt" data-mode="pvp" data-team="2">2v2 Team</div>
          <div class="mode-opt" data-mode="pvp" data-team="3">3v3 Team</div>
          <div class="mode-opt" data-mode="pvp" data-team="0">FFA (14 Players)</div>
        </div>"""

new = """      <div class="mode-grid" id="hostModes">
          <div class="mode-opt active" data-mode="pvp" data-team="1">1v1 Duel</div>
          <div class="mode-opt" data-mode="pvp" data-team="2">2v2 Team</div>
          <div class="mode-opt" data-mode="pvp" data-team="3">3v3 Team</div>
          <div class="mode-opt" data-mode="pvp" data-team="0" data-maxplayers="3">FFA (3 Players)</div>
          <div class="mode-opt" data-mode="pvp" data-team="0" data-maxplayers="4">FFA (4 Players)</div>
          <div class="mode-opt" data-mode="pvp" data-team="0" data-maxplayers="5">FFA (5 Players)</div>
          <div class="mode-opt" data-mode="pvp" data-team="0" data-maxplayers="6">FFA (6 Players)</div>
          <div class="mode-opt" data-mode="pvp" data-team="0" data-maxplayers="7">FFA (7 Players)</div>
          <div class="mode-opt" data-mode="pvp" data-team="0" data-maxplayers="8">FFA (8 Players)</div>
          <div class="mode-opt" data-mode="pvp" data-team="0" data-maxplayers="14">FFA (14 Players)</div>
        </div>"""

if old not in c:
    print("COULD NOT FIND hostModes block")
    print("Current block:")
    import re
    match = re.search(r'<div class="mode-grid" id="hostModes">[\s\S]*?</div>\s*</div>', c)
    if match:
        print(match.group(0))
else:
    c = c.replace(old, new)
    with open("public/mini-lobby.html", "w") as f:
        f.write(c)
    print("DONE — FFA options added")
