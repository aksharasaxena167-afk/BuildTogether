import { useState } from "react";
import { MessageCircle, MoreHorizontal, Pencil, Send, ThumbsUp, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { assetUrl } from "../api/axios";
import { createPostComment, deleteCommunityPost, deletePostComment, fetchPostComments, togglePostLike, updateCommunityPost, updatePostComment } from "../features/community/communitySlice";

const labels = { project_announcement: "Project announcement", progress_update: "Progress update", collaboration_request: "Collaboration request", question: "Question" };
const initials = (name) => (name || "Builder").slice(0, 1).toUpperCase();

export const CommunityPostCard = ({ post }) => {
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.users.profile);
  const comments = useSelector((state) => state.community.comments[post._id]);
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [menuOpen, setMenuOpen] = useState(false);
  const isOwner = String(post.author?._id) === String(currentUser?._id);

  const openComments = async () => {
    setShowComments((value) => !value);
    if (!comments) await dispatch(fetchPostComments(post._id));
  };
  const like = async () => { try { await dispatch(togglePostLike(post._id)).unwrap(); } catch (error) { toast.error(error?.message || "Could not update like"); } };
  const addComment = async (event) => {
    event.preventDefault();
    if (!comment.trim()) return;
    try { await dispatch(createPostComment({ id: post._id, content: comment.trim() })).unwrap(); setComment(""); setShowComments(true); } catch (error) { toast.error(error?.message || "Could not add comment"); }
  };
  const savePost = async () => {
    if (!editContent.trim()) return toast.error("Post content is required");
    try { await dispatch(updateCommunityPost({ id: post._id, payload: { content: editContent.trim() } })).unwrap(); setEditing(false); toast.success("Post updated"); } catch (error) { toast.error(error?.message || "Could not update post"); }
  };
  const removePost = async () => {
    if (!window.confirm("Delete this post?")) return;
    try { await dispatch(deleteCommunityPost(post._id)).unwrap(); toast.success("Post deleted"); } catch (error) { toast.error(error?.message || "Could not delete post"); }
  };

  return <article className="glass rounded-xl p-5">
    <div className="flex items-start justify-between gap-3"><Link to={`/profile/${post.author?._id}`} className="flex min-w-0 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand"><div className="avatar h-11 w-11 shrink-0 overflow-hidden">{post.author?.avatar ? <img src={assetUrl(post.author.avatar)} alt="" className="h-full w-full object-cover" /> : initials(post.author?.name)}</div><div className="min-w-0"><p className="truncate font-semibold hover:text-brand">{post.author?.name || "Builder"}</p><p className="truncate text-xs text-slate-500">{labels[post.type]} · {new Date(post.createdAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</p></div></Link>{isOwner && <div className="relative"><button type="button" className="icon-button" aria-label="Post actions" onClick={() => setMenuOpen((value) => !value)}><MoreHorizontal size={17} /></button>{menuOpen && <div className="absolute right-0 z-10 mt-2 w-36 rounded-lg border border-white/10 bg-panel p-1 shadow-xl"><button type="button" className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-white/10" onClick={() => { setEditing(true); setMenuOpen(false); }}><Pencil size={14} /> Edit</button><button type="button" className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-coral hover:bg-white/10" onClick={removePost}><Trash2 size={14} /> Delete</button></div>}</div>}</div>
    {editing ? <div className="mt-4"><textarea className="input min-h-28" maxLength={2000} value={editContent} onChange={(event) => setEditContent(event.target.value)} /><div className="mt-2 flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setEditing(false)}>Cancel</button><button type="button" className="btn-primary" onClick={savePost}>Save</button></div></div> : <p className="mt-4 whitespace-pre-wrap leading-7 text-slate-200">{post.content}</p>}
    {post.project && <Link to={`/projects/${post.project._id}`} className="mt-4 block rounded-lg border border-white/[0.08] bg-white/[0.03] p-3.5 transition hover:border-brand/40"><p className="text-xs font-medium text-brand">{post.project.category || "Project"}</p><p className="mt-1 text-[16px] font-semibold text-white">{post.project.title}</p><p className="mt-1 line-clamp-2 text-sm leading-5 text-slate-400">{post.project.description}</p></Link>}
    {!!(post.images?.length || post.imageUrl) && <div className={`mt-4 grid gap-2 ${(post.images?.length || 0) + (post.imageUrl ? 1 : 0) === 1 ? "grid-cols-1" : "grid-cols-2"}`}>{[...(post.images || []), ...(post.imageUrl ? [{ url: post.imageUrl }] : [])].map((image) => <img key={image.url} src={assetUrl(image.url)} alt="Post attachment" className="max-h-96 w-full rounded-xl object-cover" />)}</div>}
    <div className="mt-4 flex items-center gap-4 border-t border-white/[0.08] pt-3 text-sm text-slate-500"><button type="button" onClick={like} className={`inline-flex items-center gap-2 rounded-md px-2 py-1 transition hover:bg-white/5 ${post.likedByMe ? "text-brand" : "hover:text-slate-200"}`}><ThumbsUp size={15} /> Like {post.likeCount || 0}</button><button type="button" onClick={openComments} className="inline-flex items-center gap-2 rounded-md px-2 py-1 transition hover:bg-white/5 hover:text-slate-200"><MessageCircle size={15} /> Comments {post.commentCount || 0}</button></div>
    {showComments && <div className="mt-4 space-y-3 border-t border-white/10 pt-4"><form onSubmit={addComment} className="flex gap-2"><input className="input" maxLength={1000} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Add a comment…" /><button type="submit" disabled={!comment.trim()} className="btn-primary" aria-label="Add comment"><Send size={15} /></button></form>{comments?.length ? comments.map((item) => <Comment key={item._id} postId={post._id} item={item} currentUser={currentUser} />) : <p className="text-sm text-slate-500">No comments yet.</p>}</div>}
  </article>;
};

const Comment = ({ postId, item, currentUser }) => {
  const dispatch = useDispatch();
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(item.content);
  const mine = String(item.author?._id) === String(currentUser?._id);
  const save = async () => { try { await dispatch(updatePostComment({ id: postId, commentId: item._id, content: content.trim() })).unwrap(); setEditing(false); } catch (error) { toast.error(error?.message || "Could not update comment"); } };
  const remove = async () => { if (!window.confirm("Delete this comment?")) return; try { await dispatch(deletePostComment({ id: postId, commentId: item._id })).unwrap(); } catch (error) { toast.error(error?.message || "Could not delete comment"); } };
  return <div className="flex gap-2"><div className="avatar h-8 w-8 shrink-0 overflow-hidden">{item.author?.avatar ? <img src={assetUrl(item.author.avatar)} alt="" className="h-full w-full object-cover" /> : initials(item.author?.name)}</div><div className="min-w-0 flex-1 rounded-lg bg-white/[0.04] p-3"><div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold">{item.author?.name || "Builder"}</p>{mine && <div className="flex gap-2 text-xs text-slate-500"><button type="button" onClick={() => setEditing(!editing)} className="hover:text-white">Edit</button><button type="button" onClick={remove} className="hover:text-coral">Delete</button></div>}</div>{editing ? <div className="mt-2 flex gap-2"><input className="input" maxLength={1000} value={content} onChange={(event) => setContent(event.target.value)} /><button type="button" className="btn-primary px-3" onClick={save}>Save</button></div> : <p className="mt-1 text-sm text-slate-300">{item.content}</p>}</div></div>;
};
