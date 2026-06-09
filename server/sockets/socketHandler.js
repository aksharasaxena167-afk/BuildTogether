import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { Message } from "../models/Message.js";

const onlineUsers = new Map();

export const configureSockets = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication required"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("name avatar skills");
      if (!user) return next(new Error("User not found"));
      socket.user = user;
      next();
    } catch (error) {
      next(error);
    }
  });

  io.on("connection", (socket) => {
    onlineUsers.set(String(socket.user._id), {
      id: socket.user._id,
      name: socket.user.name,
      avatar: socket.user.avatar,
      socketId: socket.id
    });

    socket.join(`user:${socket.user._id}`);
    io.emit("presence:update", Array.from(onlineUsers.values()));

    socket.on("project:join", (projectId) => {
      socket.join(`project:${projectId}`);
      socket.to(`project:${projectId}`).emit("presence:project", {
        user: socket.user,
        status: "online"
      });
    });

    socket.on("project:leave", (projectId) => {
      socket.leave(`project:${projectId}`);
    });

    socket.on("typing:start", ({ projectId }) => {
      socket.to(`project:${projectId}`).emit("typing:start", { user: socket.user });
    });

    socket.on("typing:stop", ({ projectId }) => {
      socket.to(`project:${projectId}`).emit("typing:stop", { userId: socket.user._id });
    });

    socket.on("message:send", async ({ projectId, content }) => {
      if (!content?.trim()) return;
      const message = await Message.create({ project: projectId, sender: socket.user._id, content });
      await message.populate("sender", "name avatar");
      io.to(`project:${projectId}`).emit("message:new", message);
    });

    socket.on("disconnect", () => {
      onlineUsers.delete(String(socket.user._id));
      io.emit("presence:update", Array.from(onlineUsers.values()));
    });
  });
};
