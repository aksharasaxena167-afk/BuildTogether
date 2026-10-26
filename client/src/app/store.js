import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import chatReducer from "../features/chat/chatSlice";
import notificationReducer from "../features/notifications/notificationSlice";
import projectReducer from "../features/projects/projectSlice";
import userReducer from "../features/users/userSlice";
import directReducer from "../features/direct/directSlice";
import communityReducer from "../features/community/communitySlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    projects: projectReducer,
    users: userReducer,
    chat: chatReducer,
    notifications: notificationReducer,
    direct: directReducer,
    community: communityReducer
  }
});
