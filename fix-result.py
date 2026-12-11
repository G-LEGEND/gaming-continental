import re

with open("public/mini-solo.html", "r") as f:
    c = f.read()

pattern = re.compile(r"async function settleMatch\(didWin\) \{[\s\S]*?\n        \}", re.DOTALL)
match = pattern.search(c)

if not match:
    print("NOT FOUND")
else:
    new_fn = (
'async function settleMatch(didWin) {\n'
'            try {\n'
'                const res = await fetch(API_BASE + "/mini/end/" + roomCode, {\n'
'                    method: "POST",\n'
'                    headers: { "Content-Type": "application/json" },\n'
'                    body: JSON.stringify({ winningTeam: didWin ? 1 : 2 })\n'
'                });\n'
'                const data = await res.json();\n'
'\n'
'                const kills = data.kills || 0;\n'
'                const required = data.killsRequired || killsRequired;\n'
'                const killsOK = kills >= required;\n'
'                const survived = data.won === true;\n'
'\n'
'                const payoutEl = document.getElementById("gameOverPayout");\n'
'                const titleEl = document.getElementById("gameOverTitle");\n'
'                const textEl = document.getElementById("gameOverText");\n'
'\n'
'                const killCheck = killsOK ? "[PASS]" : "[FAIL]";\n'
'                const surviveCheck = survived ? "[PASS]" : "[FAIL]";\n'
'                const surviveText = survived ? "Survived" : "Died";\n'
'\n'
'                if (data.won) {\n'
'                    const p = (data.payouts || []).find(function(x) { return String(x.userId) === String(userId); });\n'
'                    const amount = p ? Number(p.amount).toFixed(2) : "0.00";\n'
'                    titleEl.innerText = "YOU WON!";\n'
'                    titleEl.style.color = "#22c55e";\n'
'                    textEl.innerHTML = killCheck + " Kill " + required + " bots = " + kills + "/" + required + " kills<br>" +\n'
'                                       surviveCheck + " Stay alive = " + surviveText;\n'
'                    payoutEl.innerHTML = "<div style=\'color:#22c55e\'>+" + amount + " NGN added to your balance</div>";\n'
'                } else {\n'
'                    titleEl.innerText = "YOU LOST";\n'
'                    titleEl.style.color = "#ef4444";\n'
'                    textEl.innerHTML = killCheck + " Kill " + required + " bots = " + kills + "/" + required + " kills<br>" +\n'
'                                       surviveCheck + " Stay alive = " + surviveText;\n'
'                    let reason = "You died before time ran out";\n'
'                    if (!killsOK && !survived) reason = "You died AND missed the kill target";\n'
'                    else if (!killsOK) reason = "You needed " + (required - kills) + " more kill(s)";\n'
'                    payoutEl.innerHTML = "<div style=\'color:#ef4444\'>Stake lost. " + reason + "</div>";\n'
'                }\n'
'            } catch(e) {\n'
'                console.log(e);\n'
'                document.getElementById("gameOverPayout").innerText = "Error settling.";\n'
'            }\n'
'        }'
    )
    c = c[:match.start()] + new_fn + c[match.end():]
    with open("public/mini-solo.html", "w") as f:
        f.write(c)
    print("DONE")
