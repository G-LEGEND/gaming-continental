with open("public/dashboard.html", "r") as f:
    c = f.read()

old = """    <div class="nav-item" onclick="window._supportWidgetOpen && window._supportWidgetOpen()" style="cursor:pointer;">
      <div class="nav-icon" style="background: linear-gradient(135deg, #06b6d4, #0891b2);">
        <svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
      </div>
      <div class="nav-label">Support</div>
    </div>"""

new = """    <div class="support-tile" onclick="if(window._supportWidgetOpen){window._supportWidgetOpen();}else{alert('Support widget is loading, please try again.');}" style="background: rgba(255,255,255,0.95); backdrop-filter: blur(10px); border-radius: 16px; padding: 20px 12px; text-align: center; box-shadow: 0 4px 15px rgba(0,0,0,0.1); border: 1px solid rgba(255,255,255,0.2); transition: all 0.3s ease; cursor: pointer; display: flex; flex-direction: column; align-items: center;">
      <div class="nav-icon" style="width:50px; height:50px; border-radius:50%; background: linear-gradient(135deg, #06b6d4, #0891b2); display:flex; align-items:center; justify-content:center; margin-bottom:12px; box-shadow: 0 4px 12px rgba(6,182,212,0.3);">
        <svg viewBox="0 0 24 24" style="width:24px; height:24px; fill:none; stroke:white; stroke-width:2; stroke-linecap:round; stroke-linejoin:round;"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
      </div>
      <div class="nav-label" style="font-size:0.8rem; font-weight:600; color:#2d3748; line-height:1.2;">Support</div>
    </div>"""

if old in c:
    c = c.replace(old, new)
    with open("public/dashboard.html", "w") as f:
        f.write(c)
    print("DONE — Support tile now has its own class, not .nav-item")
else:
    print("COULD NOT FIND support tile — showing current nav-items:")
    import re
    for m in re.finditer(r'<div class="nav-item"[^>]*>[\s\S]*?</div>\s*</div>', c):
        if 'support' in m.group(0).lower():
            print(m.group(0)[:300])
