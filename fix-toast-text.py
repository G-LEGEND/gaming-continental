with open("public/support-widget.js", "r") as f:
    c = f.read()

# 1. Update the toast HTML to include a text span
old_html = """<div id="sw-toast" style="position: fixed; top: 20px; right: 20px; background: #4f46e5; color: white; padding: 14px 20px; border-radius: 12px; font-weight: 600; box-shadow: 0 8px 24px rgba(0,0,0,.3); z-index: 10000; transform: translateX(400px); transition: transform .3s; max-width: 300px; display: none;">"""

new_html = """<div id="sw-toast" onclick="if(window._supportWidgetOpen){window._supportWidgetOpen();}" style="position: fixed; top: 20px; right: 20px; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 14px 20px; border-radius: 12px; font-weight: 600; box-shadow: 0 8px 24px rgba(0,0,0,.4); z-index: 10000; transform: translateX(400px); transition: transform .3s ease; max-width: 300px; display: none; cursor: pointer;">
      <div style="font-size: 12px; opacity: .9; margin-bottom: 4px;">💬 New message from Support</div>
      <div id="sw-toast-text" style="font-size: 13px; font-weight: 500;"></div>
    </div>"""

if old_html in c and 'sw-toast-text' not in c:
    c = c.replace(old_html, new_html)
    print("DONE — updated toast HTML with text span")
elif 'sw-toast-text' in c:
    print("Toast HTML already has text span")
else:
    print("COULD NOT FIND toast HTML")

# 2. Update showToastAlert() to accept text
old_fn = """  function showToastAlert() {
    const toast = document.getElementById("sw-toast");
    if (!toast) return;
    toast.style.display = "block";
    setTimeout(() => { toast.style.transform = "translateX(0)"; }, 10);
    setTimeout(() => {
      toast.style.transform = "translateX(400px)";
      setTimeout(() => { toast.style.display = "none"; }, 300);
    }, 4000);
  }"""

new_fn = """  function showToastAlert(text) {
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
  }"""

if old_fn in c:
    c = c.replace(old_fn, new_fn)
    print("DONE — updated showToastAlert to accept text")
else:
    print("COULD NOT FIND showToastAlert function (may need manual fix)")

# 3. Pass the message text when calling
c = c.replace(
    "        showToastAlert();",
    "        showToastAlert((data.message && data.message.text) ? data.message.text.substring(0, 60) : \"New message from support\");"
)
print("DONE — updated toast call to pass message text")

# 4. Fix duplicate socket.on connect listeners
old_dup = """    socket.on("connect", () => { console.log("[widget] support socket connected"); });
    socket.on("disconnect", () => { console.log("[widget] support socket disconnected"); });

    socket.on("connect", () => {
      socket.emit("register-user", { userId });
    });"""

new_dup = """    socket.on("connect", () => {
      console.log("[widget] support socket connected");
      socket.emit("register-user", { userId });
    });

    socket.on("disconnect", () => {
      console.log("[widget] support socket disconnected");
    });"""

if old_dup in c:
    c = c.replace(old_dup, new_dup)
    print("DONE — merged duplicate socket connect handlers")
else:
    print("Duplicate handler not found (may already be merged)")

with open("public/support-widget.js", "w") as f:
    f.write(c)
print("DONE")
