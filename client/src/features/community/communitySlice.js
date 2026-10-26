import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../api/axios";

export const fetchCommunityPosts = createAsyncThunk("community/fetch", async ({ feed = "forYou", page = 1 } = {}) => {
  const { data } = await api.get("/community", { params: { feed, page, limit: 10 } });
  return { ...data, feed };
});
export const createCommunityPost = createAsyncThunk("community/create", async (payload) => {
  const { data } = await api.post("/community", payload);
  return data.post;
});
export const updateCommunityPost = createAsyncThunk("community/update", async ({ id, payload }) => {
  const { data } = await api.patch(`/community/${id}`, payload);
  return data.post;
});
export const deleteCommunityPost = createAsyncThunk("community/delete", async (id) => {
  await api.delete(`/community/${id}`);
  return id;
});
export const togglePostLike = createAsyncThunk("community/like", async (id) => {
  const { data } = await api.post(`/community/${id}/like`);
  return { id, ...data };
});
export const fetchPostComments = createAsyncThunk("community/comments", async (id) => {
  const { data } = await api.get(`/community/${id}/comments`);
  return { id, comments: data.comments };
});
export const createPostComment = createAsyncThunk("community/createComment", async ({ id, content }) => {
  const { data } = await api.post(`/community/${id}/comments`, { content });
  return { id, ...data };
});
export const updatePostComment = createAsyncThunk("community/updateComment", async ({ id, commentId, content }) => {
  const { data } = await api.patch(`/community/${id}/comments/${commentId}`, { content });
  return { id, comment: data.comment };
});
export const deletePostComment = createAsyncThunk("community/deleteComment", async ({ id, commentId }) => {
  const { data } = await api.delete(`/community/${id}/comments/${commentId}`);
  return { id, commentId, commentCount: data.commentCount };
});

const communitySlice = createSlice({
  name: "community",
  initialState: { posts: [], feed: "forYou", page: 1, hasMore: false, loading: false, error: null, comments: {} },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCommunityPosts.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCommunityPosts.fulfilled, (state, action) => {
        state.loading = false;
        state.feed = action.payload.feed;
        state.page = action.payload.page;
        state.hasMore = action.payload.hasMore;
        state.posts = action.payload.page === 1 ? action.payload.posts : [...state.posts, ...action.payload.posts];
      })
      .addCase(fetchCommunityPosts.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
      .addCase(updateCommunityPost.fulfilled, (state, action) => { const index = state.posts.findIndex((post) => post._id === action.payload._id); if (index >= 0) state.posts[index] = action.payload; })
      .addCase(deleteCommunityPost.fulfilled, (state, action) => { state.posts = state.posts.filter((post) => post._id !== action.payload); })
      .addCase(togglePostLike.fulfilled, (state, action) => { const post = state.posts.find((item) => item._id === action.payload.id); if (post) { post.likedByMe = action.payload.liked; post.likeCount = action.payload.likeCount; } })
      .addCase(fetchPostComments.fulfilled, (state, action) => { state.comments[action.payload.id] = action.payload.comments; })
      .addCase(createPostComment.fulfilled, (state, action) => { state.comments[action.payload.id] = [...(state.comments[action.payload.id] || []), action.payload.comment]; const post = state.posts.find((item) => item._id === action.payload.id); if (post) post.commentCount = action.payload.commentCount; })
      .addCase(updatePostComment.fulfilled, (state, action) => { const comments = state.comments[action.payload.id] || []; const index = comments.findIndex((comment) => comment._id === action.payload.comment._id); if (index >= 0) comments[index] = action.payload.comment; })
      .addCase(deletePostComment.fulfilled, (state, action) => { state.comments[action.payload.id] = (state.comments[action.payload.id] || []).filter((comment) => comment._id !== action.payload.commentId); const post = state.posts.find((item) => item._id === action.payload.id); if (post) post.commentCount = action.payload.commentCount; });
  }
});

export default communitySlice.reducer;
