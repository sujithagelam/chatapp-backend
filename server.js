import express from "express";
import "dotenv/config";
import cors from "cors";
import http from "http";
import { connnetDB } from "./lib/db.js";
import dotenv from "dotenv";
import userRouter from "./routes/userRoutes.js";
import messageRouter from "./routes/messageRoutes.js";
import { Server } from "socket.io";

const app = express();
//intialize socket.io
const server = http.createServer(app);
export const io = new Server(server, {
  cors: { origin: "*" },
});

//store online users
export const userSocketMap = {}; //userId and socketId
//socket.io connection  handler
io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  console.log("User Connected", userId);
  if (userId) userSocketMap[userId] = socket.id;

  //emit onlie users to all connected client
  io.emit("getOnlineUsers", Object.keys(userSocketMap));
  socket.on("disconnect", () => {
    console.log("User Disconnected", userId);
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

dotenv.config();
//midlleware setup
app.use(
  express.json({
    limit: "4mb",
  }),
);
app.use(cors());
//routes setup
app.use("/api/status", (req, res) => res.send("server is live"));
app.use("/api/auth", userRouter);
app.use("/api/messages", messageRouter);
///connect to mongodb
await connnetDB();

const port = process.env.PORT || 5000;

server.listen(port, () => console.log("server on port", port));
