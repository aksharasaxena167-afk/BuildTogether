import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../api/axios";

export const fetchProjects = createAsyncThunk("projects/fetch", async (params = {}) => {
  const { data } = await api.get("/projects", { params });
  return data.projects;
});

export const fetchProject = createAsyncThunk("projects/fetchOne", async (id) => {
  const { data } = await api.get(`/projects/${id}`);
  return data;
});

export const createProject = createAsyncThunk("projects/create", async (payload) => {
  const { data } = await api.post("/projects", payload);
  return data.project;
});

export const updateProject = createAsyncThunk("projects/update", async ({ id, payload }) => {
  const { data } = await api.put(`/projects/${id}`, payload);
  return data.project;
});

export const applyToProject = createAsyncThunk("projects/apply", async ({ id, payload }) => {
  const { data } = await api.post(`/projects/${id}/apply`, payload);
  return data.application;
});

export const reviewApplication = createAsyncThunk("projects/review", async ({ projectId, applicationId, status }) => {
  const { data } = await api.patch(`/projects/${projectId}/applications/${applicationId}`, { status });
  return data;
});

export const fetchRecommendations = createAsyncThunk("projects/recommendations", async () => {
  const { data } = await api.get("/projects/recommendations");
  return data.projects;
});

const projectSlice = createSlice({
  name: "projects",
  initialState: {
    items: [],
    current: null,
    applications: [],
    recommendations: [],
    loading: false,
    error: null
  },
  reducers: {
    mergeProjectUpdate(state, action) {
      if (state.current?._id === action.payload._id) state.current = action.payload;
      state.items = state.items.map((project) => (project._id === action.payload._id ? action.payload : project));
    }
  },
  extraReducers: (builder) => {
    const pending = (state) => {
      state.loading = true;
      state.error = null;
    };
    const rejected = (state, action) => {
      state.loading = false;
      state.error = action.error.message;
    };

    builder
      .addCase(fetchProjects.pending, pending)
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProjects.rejected, rejected)
      .addCase(fetchProject.fulfilled, (state, action) => {
        state.current = action.payload.project;
        state.applications = action.payload.applications;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(fetchRecommendations.fulfilled, (state, action) => {
        state.recommendations = action.payload;
      })
      .addCase(reviewApplication.fulfilled, (state, action) => {
        state.current = action.payload.project;
        state.applications = state.applications.map((item) =>
          item._id === action.payload.application._id ? action.payload.application : item
        );
      });
  }
});

export const { mergeProjectUpdate } = projectSlice.actions;
export default projectSlice.reducer;
