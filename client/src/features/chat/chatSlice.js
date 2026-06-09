import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../api/axios";

export const fetchMessages = createAsyncThunk("chat/messages", async (projectId) => {
  const { data } = await api.get(`/projects/${projectId}/messages`);
  return data.messages;
});

export const fetchTasks = createAsyncThunk("chat/tasks", async (projectId) => {
  const { data } = await api.get(`/projects/${projectId}/tasks`);
  return data.tasks;
});

export const createTask = createAsyncThunk("chat/createTask", async ({ projectId, payload }) => {
  const { data } = await api.post(`/projects/${projectId}/tasks`, payload);
  return data.task;
});

export const updateTask = createAsyncThunk("chat/updateTask", async ({ id, payload }) => {
  const { data } = await api.patch(`/projects/tasks/${id}`, payload);
  return data.task;
});

const chatSlice = createSlice({
  name: "chat",
  initialState: { messages: [], tasks: [], onlineUsers: [], typingUsers: [], loading: false },
  reducers: {
    addMessage(state, action) {
      if (!state.messages.some((message) => message._id === action.payload._id)) {
        state.messages.push(action.payload);
      }
    },
    upsertTask(state, action) {
      const index = state.tasks.findIndex((task) => task._id === action.payload._id);
      if (index >= 0) state.tasks[index] = action.payload;
      else state.tasks.unshift(action.payload);
    },
    setOnlineUsers(state, action) {
      state.onlineUsers = action.payload;
    },
    setTypingUsers(state, action) {
      state.typingUsers = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.messages = action.payload;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.tasks = action.payload;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.tasks.unshift(action.payload);
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const index = state.tasks.findIndex((task) => task._id === action.payload._id);
        if (index >= 0) state.tasks[index] = action.payload;
      });
  }
});

export const { addMessage, setOnlineUsers, setTypingUsers, upsertTask } = chatSlice.actions;
export default chatSlice.reducer;
