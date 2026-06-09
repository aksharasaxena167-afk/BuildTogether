import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../api/axios";

export const fetchNotifications = createAsyncThunk("notifications/fetch", async () => {
  const { data } = await api.get("/notifications");
  return data.notifications;
});

export const markAllRead = createAsyncThunk("notifications/readAll", async () => {
  await api.patch("/notifications/read-all");
});

const notificationSlice = createSlice({
  name: "notifications",
  initialState: { items: [], loading: false },
  reducers: {
    addNotification(state, action) {
      state.items.unshift(action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(markAllRead.fulfilled, (state) => {
        state.items = state.items.map((item) => ({ ...item, read: true }));
      });
  }
});

export const { addNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
