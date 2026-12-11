import re

with open("public/mini-lobby.html", "r") as f:
    c = f.read()

# 1. Find the updateStakePreview function and replace it entirely
pattern = re.compile(r"function updateStakePreview\(\) \{[\s\S]*?\n  \}", re.DOTALL)
match = pattern.search(c)

if not match:
    print("NOT FOUND: updateStakePreview function")
else:
    new_fn = (
'function updateStakePreview() {\n'
'    const stake = Number(document.getElementById("botStake").value) || 0;\n'
'    const oddsTable = { 1: 1.2, 2: 2.0, 3: 3.0, 4: 5.0, 5: 7.0, 6: 9.0, 7: 12.0, 8: 15.0, 9: 20.0, 10: 25.0 };\n'
'    const odds = oddsTable[selectedBotTime] || 1.2;\n'
'    const win = stake * odds;\n'
'    const requiredKills = selectedBotTime * 10;\n'
'\n'
'    document.getElementById("previewStake").textContent = stake.toLocaleString();\n'
'    document.getElementById("previewOdds").textContent = odds.toFixed(2) + "x";\n'
'    document.getElementById("previewWin").textContent = win.toLocaleString(undefined, { maximumFractionDigits: 0 });\n'
'    document.getElementById("previewKills").textContent = requiredKills;\n'
'    document.getElementById("previewTime").textContent = selectedBotTime === 1 ? "1 minute" : (selectedBotTime + " minutes");\n'
'  }'
    )
    c = c[:match.start()] + new_fn + c[match.end():]
    print("DONE: updateStakePreview rewritten")

# 2. Fix the preview HTML block - add id to odds span and restructure rules
old_block = c[c.find('<!-- ✅ Stake Preview Box -->'):c.find('<button class="btn btn-yellow" onclick="startBotGame()">Enter The Arena</button>')]

new_block = '''<!-- ✅ Stake Preview Box -->
      <div id="stakePreview" style="background: rgba(250, 204, 21, 0.1); border: 2px solid #facc15; border-radius: 12px; padding: 14px; margin-bottom: 14px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <span style="color: #94a3b8; font-size: 13px;">STAKE</span>
          <span style="color: #facc15; font-weight: 900; font-size: 20px;">NGN <span id="previewStake">500</span></span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <span style="color: #94a3b8; font-size: 13px;">ODDS</span>
          <span id="previewOdds" style="color: #fff; font-weight: 700;">1.20x</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 8px; border-top: 1px solid rgba(250, 204, 21, 0.3);">
          <span style="color: #94a3b8; font-size: 13px;">POTENTIAL WIN</span>
          <span style="color: #22c55e; font-weight: 900; font-size: 22px;">NGN <span id="previewWin">600</span></span>
        </div>
      </div>

      <!-- ✅ Rules / Instructions -->
      <div style="background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.4); border-radius: 10px; padding: 12px; margin-bottom: 14px; font-size: 13px; color: #cbd5e1; line-height: 1.6;">
        <div style="color: #60a5fa; font-weight: 700; margin-bottom: 6px;">HOW TO WIN</div>
        <div>✓ Kill <strong><span id="previewKills">10</span> bots</strong> within <strong><span id="previewTime">1 minute</span></strong></div>
        <div>✓ <strong>Stay alive</strong> until the timer ends</div>
        <div style="margin-top: 6px; color: #ef4444;">✗ If you die OR fail to hit the kill target, you lose your stake</div>
      </div>

      '''

c = c.replace(old_block, new_block)
print("DONE: Preview HTML + rules structure updated")

with open("public/mini-lobby.html", "w") as f:
    f.write(c)
