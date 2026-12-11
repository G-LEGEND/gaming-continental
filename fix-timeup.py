with open("routes/mini.js", "r") as f:
    c = f.read()

old = """      const timeUp = room.endsAt && Date.now() >= new Date(room.endsAt).getTime();"""

new = """      // ✅ 5-second buffer for clock drift between client and server
      const timeUp = room.endsAt && Date.now() >= new Date(room.endsAt).getTime() - 5000;"""

if old in c:
    c = c.replace(old, new)
    with open("routes/mini.js", "w") as f:
        f.write(c)
    print("DONE — added 5s buffer to timeUp check")
else:
    print("COULD NOT FIND timeUp line — showing current:")
    import re
    for line in c.split("\n"):
        if "timeUp" in line:
            print(line)
