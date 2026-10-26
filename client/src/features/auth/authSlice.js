import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../api/axios";

const storedUser = localStorage.getItem("buildtogether_user");

export const register = createAsyncThunk("auth/register", async (payload) => {
  const { data } = await api.post("/auth/register", payload);
  return data;
});

export const verifyRegistrationOtp = createAsyncThunk("auth/verifyRegistrationOtp", async (payload) => {
  const { data } = await api.post("/auth/verify-otp", payload);
  return data;
});

export const resendRegistrationOtp = createAsyncThunk("auth/resendRegistrationOtp", async (payload) => {
  const { data } = await api.post("/auth/resend-otp", payload);
  return data;
});

export const login = createAsyncThunk("auth/login", async (payload) => {
  const { data } = await api.post("/auth/login", payload);
  return data;
});

export const loadMe = createAsyncThunk("auth/me", async () => {
  const { data } = await api.get("/auth/me");
  return data;
});

export const deleteAccount = createAsyncThunk("auth/deleteAccount", async () => {
  const { data } = await api.delete("/users/me");
  return data;
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: storedUser ? JSON.parse(storedUser) : null,
    token: localStorage.getItem("buildtogether_token"),
    loading: false,
    error: null
  },
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem("buildtogether_token");
      localStorage.removeItem("buildtogether_user");
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(verifyRegistrationOtp.pending, (state) => { state.loading = true; })
      .addCase(verifyRegistrationOtp.fulfilled, (state) => { state.loading = false; })
      .addCase(verifyRegistrationOtp.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
      .addCase(resendRegistrationOtp.pending, (state) => { state.loading = true; })
      .addCase(resendRegistrationOtp.fulfilled, (state) => { state.loading = false; })
      .addCase(resendRegistrationOtp.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        localStorage.setItem("buildtogether_token", action.payload.token);
        localStorage.setItem("buildtogether_user", JSON.stringify(action.payload.user));
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(loadMe.fulfilled, (state, action) => {
        state.user = action.payload.user;
        localStorage.setItem("buildtogether_user", JSON.stringify(action.payload.user));
      });
  }
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
