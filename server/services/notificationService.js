import { Notification } from "../models/Notification.js";

export const createNotification = async ({ io, recipient, type, message, project, application, actor, conversation }) => {
  const notification = application
    ? await Notification.findOneAndUpdate(
        { recipient, type, application },
        { $setOnInsert: { recipient, type, message, project, application, actor, conversation } },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      )
    : await Notification.create({ recipient, type, message, project, actor, conversation });
  await notification.populate("actor", "name avatar");
  if (io) {
    io.to(`user:${recipient}`).emit("notification:new", notification);
  }
  return notification;
};
