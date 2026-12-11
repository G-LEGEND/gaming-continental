with open("public/dashboard.html", "r") as f:
    c = f.read()

if '<script src="footer.js"></script>' not in c:
    # Add before </body>
    if "</body>" in c:
        c = c.replace("</body>", '  <script src="footer.js"></script>\n</body>')
        with open("public/dashboard.html", "w") as f:
            f.write(c)
        print("DONE — added footer.js to dashboard.html")
    else:
        print("COULD NOT FIND </body>")
else:
    print("ALREADY HAS footer.js")
