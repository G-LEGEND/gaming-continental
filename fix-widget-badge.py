with open("public/support-widget.js", "r") as f:
    c = f.read()

# Replace the socket.on("support:new-message") handler
old = """    socket.on("support:new-message", (data) => {
      if (currentTicket && String(data.ticketId) === String(currentTicket._id)) {
        // Append to open chat
        addMessageToUI(data.message);
        if (!panelOpen) {
          unread++;
          updateBadge();
        }
      } else if (!panelOpen) {
        unread++;
        updateBadge();
      }
      // Mark read if panel is open
      if (panelOpen) {
        fetch(API_BASE + "/support/my-ticket/" + userId);
      }
    });"""

new = """    socket.on("support:new-message", (data) => {
      console.log("[widget] new message received:", data);
      
      if (currentTicket && String(data.ticketId) === String(currentTicket._id) && panelOpen) {
        // Panel is open — append instantly, no need for refresh
        addMessageToUI(data.message);
        // Mark read on server
        fetch(API_BASE + "/support/my-ticket/" + userId).catch(() => {});
        // Play notification sound
        playNotificationSound();
      } else {
        // Panel is closed — show badge + play sound
        unread++;
        updateBadge();
        playNotificationSound();
        
        // Show alert on the button
        btn.style.animation = "none";
        setTimeout(() => { btn.style.animation = "pulse-notify 0.5s ease-in-out 3"; }, 10);
      }
    });"""

if old in c:
    c = c.replace(old, new)
    print("DONE — badge handler updated")

# Add sound + pulse animation
old2 = """  function updateBadge() {
    if (unread > 0) {
      badge.textContent = unread > 9 ? "9+" : unread;
      badge.style.display = "flex";
    } else {
      badge.style.display = "none";
    }
  }"""

new2 = """  function updateBadge() {
    if (unread > 0) {
      badge.textContent = unread > 99 ? "99+" : unread;
      badge.style.display = "flex";
    } else {
      badge.style.display = "none";
    }
  }

  // ✅ Play a short notification sound (generated in-browser, no file needed)
  function playNotificationSound() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {}
  }"""

if old2 in c:
    c = c.replace(old2, new2)
    print("DONE — added notification sound")

# Add pulse animation to style
old3 = """      #sw-btn:active { transform: scale(.92); }"""
new3 = """      #sw-btn:active { transform: scale(.92); }
      @keyframes pulse-notify {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.15); box-shadow: 0 0 20px rgba(239,68,68,.8); }
      }"""
if old3 in c:
    c = c.replace(old3, new3)
    print("DONE — added pulse animation")

with open("public/support-widget.js", "w") as f:
    f.write(c)
