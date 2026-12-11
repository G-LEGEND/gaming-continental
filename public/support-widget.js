// ============================================================
// Floating Support Widget — auto-injects itself into every page
// Requires: socket.io client + userId in localStorage
// ============================================================
(function () {
  if (window._supportWidgetLoaded) return;
  window._supportWidgetLoaded = true;

  const userId = localStorage.getItem("userId");
  if (!userId) return; // not logged in

  const API_BASE = window.location.origin;

  // ---------- Build the DOM ----------
  const html = `
    <style>
      #sw-btn {
        position: fixed; bottom: 95px; right: 18px;
        width: 58px; height: 58px; border-radius: 50%;
        background: linear-gradient(135deg,#4f46e5,#7c3aed);
        color: #fff; border: none; cursor: pointer;
        box-shadow: 0 6px 18px rgba(79,70,229,.5);
        z-index: 9998; display: flex; align-items: center;
        justify-content: center; font-size: 24px;
        transition: transform .2s;
      }
      #sw-btn:active { transform: scale(.92); }
      @keyframes pulse-notify {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.15); box-shadow: 0 0 20px rgba(239,68,68,.8); }
      }
      #sw-badge {
        position: fixed; bottom: 138px; right: 14px;
        background: #ef4444; color: #fff;
        font-size: 12px; font-weight: 700;
        min-width: 22px; height: 22px; padding: 0 6px;
        border-radius: 11px; display: none;
        align-items: center; justify-content: center;
        z-index: 9999; box-shadow: 0 2px 6px rgba(0,0,0,.3);
      }
      #sw-panel {
        position: fixed; bottom: 0; right: 0;
        width: 100%; max-width: 400px; height: 80vh;
        background: #fff; z-index: 9997;
        border-top-left-radius: 20px; border-top-right-radius: 20px;
        box-shadow: 0 -4px 30px rgba(0,0,0,.25);
        display: none; flex-direction: column;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      }
      #sw-panel.open { display: flex; }
      #sw-head {
        background: linear-gradient(135deg,#4f46e5,#7c3aed);
        color: #fff; padding: 16px 18px;
        border-top-left-radius: 20px; border-top-right-radius: 20px;
        display: flex; justify-content: space-between; align-items: center;
      }
      #sw-head h3 { font-size: 16px; margin: 0; font-weight: 700; }
      #sw-head small { font-size: 11px; opacity: .85; }
      #sw-close {
        background: rgba(255,255,255,.2); border: none; color: #fff;
        width: 30px; height: 30px; border-radius: 50%;
        font-size: 18px; cursor: pointer;
      }
      #sw-status {
        padding: 8px 18px; background: #f1f5f9;
        font-size: 12px; color: #64748b; text-align: center;
        border-bottom: 1px solid #e2e8f0;
      }
      #sw-status.closed { background: #fef3c7; color: #92400e; }
      #sw-msgs {
        flex: 1; overflow-y: auto; padding: 16px;
        background: #f8fafc;
      }
      .sw-msg {
        max-width: 78%; padding: 10px 14px;
        border-radius: 16px; margin-bottom: 10px;
        font-size: 14px; line-height: 1.4;
        word-wrap: break-word;
      }
      .sw-msg.user {
        background: #4f46e5; color: #fff;
        margin-left: auto; border-bottom-right-radius: 4px;
      }
      .sw-msg.admin {
        background: #fff; color: #1e293b;
        border: 1px solid #e2e8f0;
        border-bottom-left-radius: 4px;
      }
      .sw-msg small {
        display: block; font-size: 10px;
        opacity: .7; margin-top: 4px;
      }
      #sw-form {
        padding: 10px; background: #fff;
        border-top: 1px solid #e2e8f0;
        display: flex; gap: 8px;
      }
      #sw-input {
        flex: 1; padding: 12px 14px;
        border: 1px solid #cbd5e1; border-radius: 24px;
        font-size: 14px; outline: none;
        font-family: inherit;
      }
      #sw-input:focus { border-color: #4f46e5; }
      #sw-send {
        background: #4f46e5; color: #fff;
        border: none; padding: 0 18px;
        border-radius: 24px; font-weight: 700;
        cursor: pointer; font-size: 14px;
      }
      #sw-send:disabled { opacity: .5; cursor: not-allowed; }
    </style>

    <div id="sw-toast" onclick="if(window._supportWidgetOpen){window._supportWidgetOpen();}" style="position: fixed; top: 20px; right: 20px; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 14px 20px; border-radius: 12px; font-weight: 600; box-shadow: 0 8px 24px rgba(0,0,0,.4); z-index: 10000; transform: translateX(400px); transition: transform .3s ease; max-width: 300px; display: none; cursor: pointer;">
      <div style="font-size: 12px; opacity: .9; margin-bottom: 4px;">💬 New message from Support</div>
      <div id="sw-toast-text" style="font-size: 13px; font-weight: 500;"></div>
    </div>
      💬 New support message
    </div>

    <button id="sw-btn" title="Support">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
      </svg>
    </button>
    <div id="sw-badge">0</div>

    <div id="sw-panel">
      <div id="sw-head">
        <div>
          <h3>Support Chat</h3>
          <small>We usually reply within minutes</small>
        </div>
        <button id="sw-close">×</button>
      </div>
      <div id="sw-status">Open</div>
      <div id="sw-msgs"></div>
      <form id="sw-form">
        <input id="sw-input" type="text" placeholder="Type a message..." autocomplete="off" />
        <button id="sw-send" type="submit">Send</button>
      </form>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", html);

  const btn = document.getElementById("sw-btn");
  const badge = document.getElementById("sw-badge");
  const panel = document.getElementById("sw-panel");
  const closeBtn = document.getElementById("sw-close");
  const msgs = document.getElementById("sw-msgs");
  const form = document.getElementById("sw-form");
  const input = document.getElementById("sw-input");
  const statusEl = document.getElementById("sw-status");

  let socket = null;
  let currentTicket = null;
  let unread = 0;
  let panelOpen = false;

  // ---------- Socket.IO ----------
  if (window.io) {
    socket = window.io(window.location.origin);

    socket.on("connect", () => {
      console.log("[widget] support socket connected");
      socket.emit("register-user", { userId });
    });

    socket.on("disconnect", () => {
      console.log("[widget] support socket disconnected");
    });

    socket.on("support:new-message", (data) => {
      console.log("[widget] new message received:", data);
      
      if (panelOpen) {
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
        
        showToastAlert((data.message && data.message.text) ? data.message.text.substring(0, 60) : "New message from support");
        // Show alert on the button
        btn.style.animation = "none";
        setTimeout(() => { btn.style.animation = "pulse-notify 0.5s ease-in-out 3"; }, 10);
      }
    });

    socket.on("support:closed", () => {
      if (currentTicket) {
        currentTicket.status = "closed";
        updateStatusUI();
      }
    });
  }

  // ---------- UI helpers ----------
  function updateBadge() {
    if (unread > 0) {
      badge.textContent = unread > 99 ? "99+" : unread;
      badge.style.display = "flex";
    } else {
      badge.style.display = "none";
    }
  }

  // ✅ Play a short notification sound (generated in-browser, no file needed)
  function showToastAlert(text) {
    const toast = document.getElementById("sw-toast");
    const textEl = document.getElementById("sw-toast-text");
    if (!toast) return;
    if (textEl) textEl.textContent = text || "You have a new reply";
    toast.style.display = "block";
    setTimeout(() => { toast.style.transform = "translateX(0)"; }, 10);
    clearTimeout(window._swToastTimer);
    window._swToastTimer = setTimeout(() => {
      toast.style.transform = "translateX(400px)";
      setTimeout(() => { toast.style.display = "none"; }, 300);
    }, 4000);
  }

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
  }

  function updateStatusUI() {
    if (currentTicket && currentTicket.status === "closed") {
      statusEl.textContent = "✓ Ticket closed by support. Send a new message to reopen.";
      statusEl.className = "closed";
    } else {
      statusEl.textContent = "Open";
      statusEl.className = "";
    }
  }

  function formatTime(iso) {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function addMessageToUI(msg) {
    const div = document.createElement("div");
    div.className = "sw-msg " + msg.sender;
    div.innerHTML = `${escapeHtml(msg.text)}<small>${msg.sender === "admin" ? "Support" : "You"} · ${formatTime(msg.createdAt)}</small>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  // ---------- Load ticket ----------
  async function loadTicket() {
    try {
      const res = await fetch(API_BASE + "/support/my-ticket/" + userId);
      const data = await res.json();
      currentTicket = data.ticket;
      msgs.innerHTML = "";
      if (data.messages && data.messages.length) {
        data.messages.forEach(addMessageToUI);
      } else {
        msgs.innerHTML = '<div style="text-align:center;color:#94a3b8;padding:20px;font-size:13px;">No messages yet. Say hi 👋</div>';
      }
      updateStatusUI();
    } catch (err) {
      console.error("Load ticket error:", err);
    }
  }

  // ---------- Send message ----------
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    try {
      const res = await fetch(API_BASE + "/support/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, text })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (!currentTicket) currentTicket = { _id: data.ticketId, status: "open" };
      addMessageToUI(data.msg);
      updateStatusUI();
    } catch (err) {
      console.error("Send error:", err);
      alert("Failed to send message: " + err.message);
    }
  });

  // ---------- Open / close panel ----------
  async function openPanel() {
    panel.classList.add("open");
    panelOpen = true;
    unread = 0;
    updateBadge();
    input.focus();
    await loadTicket();
  }

  window._supportWidgetOpen = openPanel;

  btn.addEventListener("click", () => {
    if (panelOpen) {
      panel.classList.remove("open");
      panelOpen = false;
    } else {
      openPanel();
    }
  });

  closeBtn.addEventListener("click", () => {
    panel.classList.remove("open");
    panelOpen = false;
  });

  // Initial load to fetch unread count
  if (socket) {
    // On first load, quietly check for unread admin messages
    setTimeout(async () => {
      try {
        const res = await fetch(API_BASE + "/support/my-ticket/" + userId);
        const data = await res.json();
        if (data.messages) {
          const unreadCount = data.messages.filter(m => m.sender === "admin" && !m.readByUser).length;
          if (unreadCount > 0) {
            unread = unreadCount;
            updateBadge();
          }
        }
      } catch (e) {}
    }, 1000);
  }
})();
