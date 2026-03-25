const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

// Salas
let salas = {};

io.on("connection", (socket) => {
  console.log("Jugador conectado:", socket.id);

  socket.on("join", ({ sala, nombre }) => {
    socket.join(sala);

    if (!salas[sala]) salas[sala] = {};

    salas[sala][socket.id] = {
      x: 0,
      y: 0,
      nombre: nombre
    };

    socket.emit("players", salas[sala]);
    socket.to(sala).emit("new_player", {
      id: socket.id,
      data: salas[sala][socket.id]
    });
  });

  socket.on("move", ({ sala, x, y }) => {
    if (!salas[sala]) return;

    salas[sala][socket.id].x = x;
    salas[sala][socket.id].y = y;

    socket.to(sala).emit("update", {
      id: socket.id,
      x,
      y
    });
  });

  socket.on("disconnect", () => {
    for (let sala in salas) {
      if (salas[sala][socket.id]) {
        delete salas[sala][socket.id];
        socket.to(sala).emit("remove", socket.id);
      }
    }
  });
});

app.get("/", (req, res) => {
  res.send("Servidor activo 🚀");
});

server.listen(3000, () => {
  console.log("Servidor en puerto 3000");
});