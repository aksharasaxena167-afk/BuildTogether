import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProfile } from "../features/users/userSlice";
import { fetchCommunityPosts } from "../features/community/communitySlice";
import { CommunityComposer } from "../components/CommunityComposer";
import { CommunityPostCard } from "../components/CommunityPostCard";
import { EmptyState } from "../components/EmptyState";

export const HomeFeedCommunityPage = () => {
  const dispatch = useDispatch();
  const [feed, setFeed] = useState("forYou");
  const profile = useSelector((state) => state.users.profile);
  const { posts, loading, error, page, hasMore } = useSelector((state) => state.community);
  const firstName = profile?.name?.split(" ")[0] || "builder";

  useEffect(() => { dispatch(fetchProfile()); }, [dispatch]);
  useEffect(() => { dispatch(fetchCommunityPosts({ feed, page: 1 })); }, [dispatch, feed]);

  return <div className="mx-auto max-w-4xl space-y-6">
    <div><p className="eyebrow">Home / community</p><h1 className="mt-2 text-3xl font-black md:text-5xl">Good to see you, {firstName}.</h1><p className="mt-2 text-slate-400">Share progress, ask questions, and find momentum with the BuildTogether community.</p></div>
    <CommunityComposer />
    <div className="flex gap-2 border-b border-white/10" role="tablist" aria-label="Community feeds"><button type="button" role="tab" aria-selected={feed === "forYou"} onClick={() => setFeed("forYou")} className={`border-b-2 px-4 py-3 text-sm font-semibold ${feed === "forYou" ? "border-brand text-white" : "border-transparent text-slate-500"}`}>For You</button><button type="button" role="tab" aria-selected={feed === "following"} onClick={() => setFeed("following")} className={`border-b-2 px-4 py-3 text-sm font-semibold ${feed === "following" ? "border-brand text-white" : "border-transparent text-slate-500"}`}>Following</button></div>
    {loading && !posts.length ? <div className="space-y-4"><div className="h-48 animate-pulse rounded-2xl bg-white/[0.05]" /><div className="h-48 animate-pulse rounded-2xl bg-white/[0.05]" /></div> : error ? <EmptyState title="Couldn’t load the community feed" description={error} action={<button type="button" className="btn-primary" onClick={() => dispatch(fetchCommunityPosts({ feed, page: 1 }))}>Try again</button>} /> : posts.length ? <div className="space-y-4">{posts.map((post) => <CommunityPostCard key={post._id} post={post} />)}{hasMore && <button type="button" className="btn-ghost w-full" onClick={() => dispatch(fetchCommunityPosts({ feed, page: page + 1 }))}>Load more</button>}</div> : <EmptyState title={feed === "following" ? "Your Following feed is quiet" : "No community posts yet"} description={feed === "following" ? "Follow builders from their profiles to see their updates here." : "Be the first to share a project update, collaboration request, or question."} action={<Link to="/network" className="btn-primary">Meet builders</Link>} />}
  </div>;
};
