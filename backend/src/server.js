import "dotenv/config";
import http from "http";
import { Server } from "socket.io";
import { createApp } from "./app.js";
import { registerLocationSocket } from "./sockets/locationSocket.js";

const app = createApp();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  }
});

app.set("io", io);
registerLocationSocket(io);

const port = Number(process.env.SERVER_PORT || 5000);
server.listen(port, () => {
  console.log(`WasteWise Nigeria API running on http://localhost:${port}`);
});
