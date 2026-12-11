with open("public/support-widget.js", "r") as f:
    c = f.read()

# Add toast HTML
old_html = """    <button id="sw-btn" title="Support">"""
new_html = """    <div id="sw-toast" style="position: fixed; top: 20px; right: 20px; background: #4f46e5; color: white; padding: 14px 20px; border-radius: 12px; font-weight: 600; box-shadow: 0 8px 24px rgba(0,0,0,.3); z-index: 10000; transform: translateX(400px); transition: transform .3s; max-width: 300px; display: none;">
      💬 New support message
    </div>

    <button id="sw-btn" title="Support">"""

if old_html in c:
    c = c.replace(old_html, new_html)
    print("DONE — toast HTML added")

# Add toast logic
old_js = """  function playNotificationSound() {"""
new_js = """  function showToastAlert() {
    const toast = document.getElementById("sw-toast");
    if (!toast) return;
    toast.style.display = "block";
    setTimeout(() => { toast.style.transform = "translateX(0)"; }, 10);
    setTimeout(() => {
      toast.style.transform = "translateX(400px)";
      setTimeout(() => { toast.style.display = "none"; }, 300);
    }, 4000);
  }

  function playNotificationSound() {"""

if old_js in c:
    c = c.replace(old_js, new_js)
    print("DONE — toast function added")

# Use toast in socket handler
if "showToastAlert();" not in c:
    c = c.replace(
        "        // Show alert on the button",
        "        showToastAlert();\n        // Show alert on the button"
    )
    print("DONE — toast called in socket handler")

with open("public/support-widget.js", "w") as f:
    f.write(c)
