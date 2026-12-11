with open("public/mini-lobby.html", "r") as f:
    c = f.read()

# Replace all FFA buttons with "under maintenance" versions
old = """          <div class="mode-opt" data-mode="pvp" data-team="0" data-maxplayers="3">FFA (3 Players)</div>
          <div class="mode-opt" data-mode="pvp" data-team="0" data-maxplayers="4">FFA (4 Players)</div>
          <div class="mode-opt" data-mode="pvp" data-team="0" data-maxplayers="5">FFA (5 Players)</div>
          <div class="mode-opt" data-mode="pvp" data-team="0" data-maxplayers="6">FFA (6 Players)</div>
          <div class="mode-opt" data-mode="pvp" data-team="0" data-maxplayers="7">FFA (7 Players)</div>
          <div class="mode-opt" data-mode="pvp" data-team="0" data-maxplayers="8">FFA (8 Players)</div>
          <div class="mode-opt" data-mode="pvp" data-team="0" data-maxplayers="14">FFA (14 Players)</div>"""

new = """          <div class="mode-opt disabled-ffa" onclick="showFfaMaintenance()" style="opacity: 0.5; cursor: not-allowed;">FFA (3 Players)<small style="color:#f59e0b;">Under Maintenance</small></div>
          <div class="mode-opt disabled-ffa" onclick="showFfaMaintenance()" style="opacity: 0.5; cursor: not-allowed;">FFA (4 Players)<small style="color:#f59e0b;">Under Maintenance</small></div>
          <div class="mode-opt disabled-ffa" onclick="showFfaMaintenance()" style="opacity: 0.5; cursor: not-allowed;">FFA (5 Players)<small style="color:#f59e0b;">Under Maintenance</small></div>
          <div class="mode-opt disabled-ffa" onclick="showFfaMaintenance()" style="opacity: 0.5; cursor: not-allowed;">FFA (6 Players)<small style="color:#f59e0b;">Under Maintenance</small></div>
          <div class="mode-opt disabled-ffa" onclick="showFfaMaintenance()" style="opacity: 0.5; cursor: not-allowed;">FFA (7 Players)<small style="color:#f59e0b;">Under Maintenance</small></div>
          <div class="mode-opt disabled-ffa" onclick="showFfaMaintenance()" style="opacity: 0.5; cursor: not-allowed;">FFA (8 Players)<small style="color:#f59e0b;">Under Maintenance</small></div>
          <div class="mode-opt disabled-ffa" onclick="showFfaMaintenance()" style="opacity: 0.5; cursor: not-allowed;">FFA (14 Players)<small style="color:#f59e0b;">Under Maintenance</small></div>"""

if old in c:
    c = c.replace(old, new)
    print("DONE — FFA buttons disabled with maintenance message")
else:
    print("COULD NOT FIND FFA buttons — checking for alt layout")
    # Try simpler replacement: just add onclick + opacity to any FFA button
    import re
    pattern = re.compile(r'<div class="mode-opt" data-mode="pvp" data-team="0"[^>]*>FFA \(([0-9]+) Players\)</div>')
    def repl(m):
        n = m.group(1)
        return f'<div class="mode-opt disabled-ffa" onclick="showFfaMaintenance()" style="opacity: 0.5; cursor: not-allowed;">FFA ({n} Players)<small style="color:#f59e0b;">Under Maintenance</small></div>'
    c = pattern.sub(repl, c)
    print("DONE — FFA buttons disabled (regex fallback)")

# Add showFfaMaintenance function before updateStakePreview
old2 = "  function updateStakePreview() {"
new2 = """  function showFfaMaintenance() {
    showToast("FFA mode is under maintenance. Coming back soon!");
  }

  function updateStakePreview() {"""

if old2 in c and "showFfaMaintenance" not in c.split("showFfaMaintenance")[0]:
    # Check if function not already added
    pass
if "function showFfaMaintenance" not in c:
    c = c.replace(old2, new2)
    print("DONE — added showFfaMaintenance() function")

with open("public/mini-lobby.html", "w") as f:
    f.write(c)
