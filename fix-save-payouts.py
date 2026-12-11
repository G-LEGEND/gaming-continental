with open("routes/mini.js", "r") as f:
    c = f.read()

# Find the FFA block's room.status = "finished" and add room.payouts before it
# Look for the unique FFA block signature
ffa_marker = "console.log(`🏆 FFA ${totalPlayers}"
if ffa_marker not in c:
    print("COULD NOT FIND FFA MARKER — trying alternate")
    ffa_marker = "console.log(`🏆 FFA 3"

if ffa_marker in c:
    idx = c.find(ffa_marker)
    status_idx = c.find('room.status = "finished"', idx)
    if status_idx > 0:
        # Check if already patched
        if "room.payouts = payouts" not in c[idx:status_idx+30]:
            c = c[:status_idx] + "room.payouts = payouts;\n    " + c[status_idx:]
            print("DONE — added room.payouts = payouts")
        else:
            print("ALREADY has room.payouts")
    else:
        print("COULD NOT FIND room.status after FFA block")
else:
    print("COULD NOT FIND FFA marker — pasting snippet around line 200 of mini.js:")
    lines = c.split("\n")
    for i, line in enumerate(lines):
        if "FFA" in line or "winningTeam" in line:
            print(f"  Line {i+1}: {line[:80]}")

with open("routes/mini.js", "w") as f:
    f.write(c)
