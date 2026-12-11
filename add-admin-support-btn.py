with open("public/admin-dashboard.html", "r") as f:
    c = f.read()

old = """      <button class="admin-btn" onclick="goPage('admin-bet.html')">"""

new = """      <button class="admin-btn" onclick="goPage('admin-support.html')" style="position: relative;">
        <div class="nav-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        </div>
        Support
        <span id="supportBadge" style="display:none; position: absolute; top: 6px; right: 6px; background: #ef4444; color: white; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 8px;">0</span>
      </button>

      <button class="admin-btn" onclick="goPage('admin-bet.html')">"""

if old in c and "admin-support.html" not in c:
    c = c.replace(old, new, 1)
    with open("public/admin-dashboard.html", "w") as f:
        f.write(c)
    print("DONE — added Support button")
elif "admin-support.html" in c:
    print("ALREADY HAS Support button")
else:
    print("COULD NOT FIND insertion point")
