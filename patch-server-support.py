with open("server.js", "r") as f:
    c = f.read()

# 1. Add require for support routes
if 'require("./routes/support")' not in c:
    c = c.replace(
        'const paystackRoutes = require("./routes/paystack");',
        'const supportRoutes = require("./routes/support");\nconst paystackRoutes = require("./routes/paystack");'
    )
    print("Added support require")

# 2. Add app.use for support routes
if 'app.use("/support"' not in c:
    c = c.replace(
        'app.use("/paystack", paystackRoutes);',
        'app.use("/paystack", paystackRoutes);\napp.use("/support", supportRoutes);'
    )
    print("Added /support mount")

# 3. Add io to app + socket room registration for user/admin
# Look for existing attachGameSocket and add support room logic
if 'register-admin' not in c:
    old_socket = 'const { attachGameSocket } = require("./sockets/gameSocket");\nattachGameSocket(io);'
    new_socket = """const { attachGameSocket } = require("./sockets/gameSocket");
attachGameSocket(io);

// ✅ Attach io to app so routes can emit socket events
app.set("io", io);

// ✅ Support chat rooms — admins + users
io.on("connection", (socket) => {
  socket.on("register-admin", () => {
    socket.join("admin-room");
  });
  socket.on("register-user", (data) => {
    if (data && data.userId) {
      socket.join("user-" + data.userId);
    }
  });
});"""

    if old_socket in c:
        c = c.replace(old_socket, new_socket)
        print("Added socket room registration")
    else:
        print("Could not find attachGameSocket block")

with open("server.js", "w") as f:
    f.write(c)
print("DONE")
