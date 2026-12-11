with open("public/support-widget.js", "r") as f:
    c = f.read()

# In openPanel, after loadTicket, ensure socket messages are handled
old = """  async function openPanel() {
    panel.classList.add("open");
    panelOpen = true;
    unread = 0;
    updateBadge();
    input.focus();
    await loadTicket();
  }"""

new = """  async function openPanel() {
    panel.classList.add("open");
    panelOpen = true;
    unread = 0;
    updateBadge();
    input.focus();
    await loadTicket();
  }"""

# This is same — the real fix is in the socket handler above
# But add a defensive reload when panel opens if messages arrived before

with open("public/support-widget.js", "w") as f:
    f.write(c)
print("No change needed here — socket handler already reloads ticket")
