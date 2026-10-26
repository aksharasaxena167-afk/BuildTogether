import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../api/axios";

export const fetchProfile = createAsyncThunk("users/profile", async () => {
  const { data } = await api.get("/users/me");
  return data.user;
});

export const fetchPublicProfile = createAsyncThunk("users/publicProfile", async (userId) => {
  const { data } = await api.get(`/users/${userId}`);
  return data.user;
});

export const updateProfile = createAsyncThunk("users/updateProfile", async (payload) => {
  const { data } = await api.put("/users/me", payload);
  return data.user;
});

export const uploadAvatar = createAsyncThunk("users/uploadAvatar", async (file) => {
  const body = new FormData();
  body.append("avatar", file);
  const { data } = await api.post("/users/me/avatar", body);
  return data.user;
});

export const removeAvatar = createAsyncThunk("users/removeAvatar", async () => {
  const { data } = await api.delete("/users/me/avatar");
  return data.user;
});

export const fetchTeammates = createAsyncThunk("users/teammates", async () => {
  const { data } = await api.get("/users/recommendations/teammates");
  return data.teammates;
});

export const fetchConnections = createAsyncThunk("users/connections", async () => {
  const { data } = await api.get("/users/connections");
  return data;
});
export const sendConnectionRequest = createAsyncThunk("users/sendConnection", async (userId) => { const { data } = await api.post(`/users/${userId}/connections`); return data.request; });
export const updateConnectionRequest = createAsyncThunk("users/updateConnection", async ({ requestId, action }) => { const { data } = await api.patch(`/users/connections/${requestId}`, { action }); return { requestId, action, ...data }; });
export const followUser = createAsyncThunk("users/follow", async (userId) => { const { data } = await api.post(`/users/${userId}/follow`); return { userId, ...data }; });
export const unfollowUser = createAsyncThunk("users/unfollow", async (userId) => { const { data } = await api.delete(`/users/${userId}/follow`); return { userId, ...data }; });

const userSlice = createSlice({
  name: "users",
  initialState: { profile: null, teammates: [], connections: { incoming: [], outgoing: [], connections: [] }, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(uploadAvatar.fulfilled, (state, action) => { state.profile = action.payload; })
      .addCase(removeAvatar.fulfilled, (state, action) => { state.profile = action.payload; })
      .addCase(fetchTeammates.fulfilled, (state, action) => {
        state.teammates = action.payload;
      });
    builder
      .addCase(fetchConnections.fulfilled, (state, action) => { state.connections = action.payload; })
      .addCase(sendConnectionRequest.fulfilled, (state, action) => { state.connections.outgoing.unshift(action.payload); })
      .addCase(updateConnectionRequest.fulfilled, (state, action) => {
        const { requestId, action: type, request } = action.payload;
        state.connections.incoming = state.connections.incoming.filter((item) => item._id !== requestId);
        state.connections.outgoing = state.connections.outgoing.filter((item) => item._id !== requestId);
        if (type === "accept" && request) state.connections.connections.unshift({ ...request, user: request.requester });
        if (type === "remove" || type === "cancel") state.connections.connections = state.connections.connections.filter((item) => item._id !== requestId);
      });
  }
});

export default userSlice.reducer;
