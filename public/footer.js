function loadFooter() {
  const container = document.getElementById("footerContainer");
  if (!container) {
    // No footer container on this page (e.g. dashboard) — skip silently
    return;
  }
  fetch("footer.html")
    .then(res => res.text())
    .then(html => {
      container.innerHTML = html;
      const items = container.querySelectorAll(".footer-item");
      items.forEach(item => {
        item.addEventListener("click", () => {
          const page = item.getAttribute("data-page");
          if (page) {
            console.log("Navigating to:", page);
            window.location.href = page;
          }
        });
      });
    })
    .catch(err => console.error("Footer load failed:", err));
}

document.addEventListener("DOMContentLoaded", loadFooter);

// ✅ Load support widget on every page (independent of footer)
(function injectSupportWidget() {
  if (window._supportWidgetLoaded) return;
  var s = document.createElement("script");
  s.src = "/support-widget.js";
  s.onload = function() {
    console.log("[footer.js] Support widget loaded");
  };
  s.onerror = function() {
    console.error("[footer.js] Support widget failed to load");
  };
  document.body.appendChild(s);
})();
