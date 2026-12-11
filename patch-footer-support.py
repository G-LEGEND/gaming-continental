with open("public/footer.js", "r") as f:
    c = f.read()

if "support-widget.js" not in c:
    # Add widget loader at the end of footer.js
    c += """

// ✅ Load support widget on every page
(function() {
  if (window._supportWidgetLoaded) return;
  var s = document.createElement("script");
  s.src = "/support-widget.js";
  document.body.appendChild(s);
})();
"""
    with open("public/footer.js", "w") as f:
        f.write(c)
    print("DONE — added widget loader to footer.js")
else:
    print("ALREADY HAS widget loader")
