import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addMessage, setOnlineUsers, upsertTask } from "../features/chat/chatSlice";
import { addNotification } from "../features/notifications/notificationSlice";
import { mergeProjectUpdate } from "../features/projects/projectSlice";
import { addDirectMessage } from "../features/direct/directSlice";
import { connectSocket, disconnectSocket } from "../services/socket";

export const useSocket = () => {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);

  useEffect(() => {
    if (!token) {
      disconnectSocket();
      return undefined;
    }

    const socket = connectSocket(token);
    socket.on("message:new", (message) => dispatch(addMessage(message)));
    socket.on("task:created", (task) => dispatch(upsertTask(task)));
    socket.on("task:updated", (task) => dispatch(upsertTask(task)));
    socket.on("presence:update", (users) => dispatch(setOnlineUsers(users)));
    socket.on("notification:new", (notification) => dispatch(addNotification(notification)));
    socket.on("project:updated", (project) => dispatch(mergeProjectUpdate(project)));
    socket.on("direct:message", (payload) => dispatch(addDirectMessage(payload)));

    return () => {
      socket.off("message:new");
      socket.off("task:created");
      socket.off("task:updated");
      socket.off("presence:update");
      socket.off("notification:new");
      socket.off("project:updated");
      socket.off("direct:message");
    };
  }, [dispatch, token]);
};
