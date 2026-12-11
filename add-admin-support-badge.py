with open("public/admin-dashboard.html", "r") as f:
    c = f.read()

if "loadSupportBadge" not in c:
    # Insert before the final </script>
    old = """    document.addEventListener("DOMContentLoaded", function() {
      if (!checkAdminAuth()) return;
      updateAdminInfo();
      loadUsers();
    });"""

    new = """    document.addEventListener("DOMContentLoaded", function() {
      if (!checkAdminAuth()) return;
      updateAdminInfo();
      loadUsers();
      loadSupportBadge();
      // Refresh badge every 30s
      setInterval(loadSupportBadge, 30000);
    });

    async function loadSupportBadge() {
      try {
        const adminEmail = localStorage.getItem("adminEmail");
        if (!adminEmail) return;
        const res = await fetch(`${API_BASE}/support/admin/all`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: adminEmail })
        });
        if (!res.ok) return;
        const tickets = await res.json();
        let unread = 0;
        tickets.forEach(t => {
          if (t.status === "open") {
            unread += t.messages.filter(m => m.sender === "user" && !m.readByAdmin).length;
          }
        });
        const badge = document.getElementById("supportBadge");
        if (badge) {
          if (unread > 0) {
            badge.textContent = unread > 99 ? "99+" : unread;
            badge.style.display = "inline-block";
          } else {
            badge.style.display = "none";
          }
        }
      } catch (e) {}
    }"""

    if old in c:
        c = c.replace(old, new)
        with open("public/admin-dashboard.html", "w") as f:
            f.write(c)
        print("DONE — added support badge updater")
    else:
        print("COULD NOT FIND DOMContentLoaded block")
else:
    print("ALREADY HAS loadSupportBadge")
