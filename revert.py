import re

with open("public/mini-solo.html", "r") as f:
    c = f.read()

pattern = re.compile(r"async function settleMatch\(didWin\) \{[\s\S]*?\n        \}", re.DOTALL)
match = pattern.search(c)

if not match:
    print("NOT FOUND")
else:
    clean_fn = """async function settleMatch(didWin) {
            try {
                const res = await fetch(`${API_BASE}/mini/end/${roomCode}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ winningTeam: didWin ? 1 : 2 })
                });
                const data = await res.json();
                const payoutEl = document.getElementById("gameOverPayout");
                if (data.won) {
                    const p = (data.payouts || []).find(x => String(x.userId) === String(userId));
                    payoutEl.innerText = p ? "You won N" + Number(p.amount).toFixed(2) + "!" : "You won!";
                    payoutEl.style.color = "#22c55e";
                } else {
                    const req = data.killsRequired || killsRequired;
                    payoutEl.innerText = "You lost. Kills: " + (data.kills || 0) + "/" + req;
                    payoutEl.style.color = "#ef4444";
                }
            } catch(e) {
                payoutEl.innerText = "Error settling.";
            }
        }"""
    c = c[:match.start()] + clean_fn + c[match.end():]
    with open("public/mini-solo.html", "w") as f:
        f.write(c)
    print("DONE")
