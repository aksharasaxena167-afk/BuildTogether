import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../api/axios";

export const fetchProfile = createAsyncThunk("users/profile", async () => {
  const { data } = await api.get("/users/me");
  return data.user;
});

export const updateProfile = createAsyncThunk("users/updateProfile", async (payload) => {
  const { data } = await api.put("/users/me", payload);
  return data.user;
});

export const fetchTeammates = createAsyncThunk("users/teammates", async () => {
  const { data } = await api.get("/users/recommendations/teammates");
  return data.teammates;
});

const userSlice = createSlice({
  name: "users",
  initialState: { profile: null, teammates: [], loading: false, error: null },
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
      .addCase(fetchTeammates.fulfilled, (state, action) => {
        state.teammates = action.payload;
      });
  }
});

export default userSlice.reducer;
