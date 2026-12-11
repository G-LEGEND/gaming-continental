with open("routes/mini.js", "r") as f:
    c = f.read()

old = "won = timeUp && stillAlive && (player.kills || 0) >= killsRequired;"

if old not in c:
    print("COULD NOT FIND won line")
else:
    new = (
        'console.log("=== SOLO DEBUG ===");\n'
        '      console.log("endsAt:", room.endsAt);\n'
        '      console.log("Now:", new Date());\n'
        '      console.log("TimeUp:", timeUp);\n'
        '      console.log("stillAlive:", stillAlive);\n'
        '      console.log("kills:", player.kills, "required:", killsRequired);\n'
        '      won = timeUp && stillAlive && (player.kills || 0) >= killsRequired;\n'
        '      console.log("won:", won);\n'
        '      console.log("=== END DEBUG ===");'
    )
    c = c.replace(old, new)
    with open("routes/mini.js", "w") as f:
        f.write(c)
    print("DONE — added debug logs")
