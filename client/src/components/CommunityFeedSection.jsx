import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchCommunityPosts } from "../features/community/communitySlice";
import { CommunityPostCard } from "./CommunityPostCard";
import { EmptyState } from "./EmptyState";

export const CommunityFeedSection = () => {
  const dispatch = useDispatch();
  const [feed, setFeed] = useState("forYou");
  const { posts, loading, error, page, hasMore } = useSelector((state) => state.community);
  useEffect(() => { dispatch(fetchCommunityPosts({ feed, page: 1 })); }, [dispatch, feed]);
  return <section className="space-y-5"><div><h2 className="section-heading">Community</h2><p className="mt-1 text-sm text-slate-400">See project announcements, progress, collaboration requests, and questions.</p></div><div className="flex gap-2 border-b border-white/[0.08]" role="tablist" aria-label="Community feeds"><button type="button" role="tab" aria-selected={feed === "forYou"} onClick={() => setFeed("forYou")} className={`filter-tab ${feed === "forYou" ? "filter-tab-active" : ""}`}>For You</button><button type="button" role="tab" aria-selected={feed === "following"} onClick={() => setFeed("following")} className={`filter-tab ${feed === "following" ? "filter-tab-active" : ""}`}>Following</button></div>{loading && !posts.length ? <div className="space-y-4"><div className="h-48 animate-pulse rounded-2xl bg-white/[0.04]" /><div className="h-48 animate-pulse rounded-2xl bg-white/[0.04]" /></div> : error ? <EmptyState title="Couldn’t load the community feed" description={error} action={<button type="button" className="btn-primary" onClick={() => dispatch(fetchCommunityPosts({ feed, page: 1 }))}>Try again</button>} /> : posts.length ? <div className="space-y-4">{posts.map((post) => <CommunityPostCard key={post._id} post={post} />)}{hasMore && <button type="button" className="btn-ghost w-full" onClick={() => dispatch(fetchCommunityPosts({ feed, page: page + 1 }))}>Load more</button>}</div> : <EmptyState title={feed === "following" ? "Your Following feed is quiet" : "No community posts yet"} description={feed === "following" ? "Follow builders from their profiles to see their updates here." : "Community updates will appear here when builders publish them."} action={<Link to="/create?type=progress_update" className="btn-primary">Publish an update</Link>} />}</section>;
};
