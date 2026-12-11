with open("public/dashboard.html", "r") as f:
    c = f.read()

# Add Support tile before Account tile
old = """    <div class="nav-item" data-page="account.html">
      <div class="nav-icon">
        <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
      </div>
      <div class="nav-label">Account</div>
    </div>"""

new = """    <div class="nav-item" data-page="account.html">
      <div class="nav-icon">
        <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
      </div>
      <div class="nav-label">Account</div>
    </div>

    <div class="nav-item" onclick="window._supportWidgetOpen && window._supportWidgetOpen()" style="cursor:pointer;">
      <div class="nav-icon" style="background: linear-gradient(135deg, #06b6d4, #0891b2);">
        <svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
      </div>
      <div class="nav-label">Support</div>
    </div>"""

if old in c and "Support" not in c.split("nav-item")[0]:
    c = c.replace(old, new)
    with open("public/dashboard.html", "w") as f:
        f.write(c)
    print("DONE — added Support tile to dashboard")
else:
    print("ALREADY HAS Support tile or Account block mismatch")
