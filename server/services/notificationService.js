import { Notification } from "../models/Notification.js";

export const createNotification = async ({ io, recipient, type, message, project }) => {
  const notification = await Notification.create({ recipient, type, message, project });
  if (io) {
    io.to(`user:${recipient}`).emit("notification:new", notification);
  }
  return notification;
};
