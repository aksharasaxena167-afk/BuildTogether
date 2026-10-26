import { useSearchParams } from "react-router-dom";
import { ExploreProjectsPage } from "./ExploreProjectsPage";
import { CommunityFeedSection } from "../components/CommunityFeedSection";

export const HomeHubPage = () => {
  const [params, setParams] = useSearchParams();
  const section = params.get("section") === "community" ? "community" : "explore";
  return <div className="mx-auto max-w-7xl space-y-6"><div><p className="eyebrow">Home</p><h1 className="page-title">Build something meaningful.</h1><p className="mt-2 text-sm text-slate-400">Explore projects and keep up with the BuildTogether community.</p></div><div className="inline-flex rounded-lg border border-white/[0.08] bg-white/[0.03] p-1" role="tablist" aria-label="Home sections"><button type="button" role="tab" aria-selected={section === "explore"} onClick={() => setParams({ section: "explore" })} className={`rounded-md px-3.5 py-2 text-sm font-medium transition ${section === "explore" ? "bg-brand/15 text-white" : "text-slate-400 hover:text-white"}`}>Explore Projects</button><button type="button" role="tab" aria-selected={section === "community"} onClick={() => setParams({ section: "community" })} className={`rounded-md px-3.5 py-2 text-sm font-medium transition ${section === "community" ? "bg-brand/15 text-white" : "text-slate-400 hover:text-white"}`}>Community</button></div>{section === "explore" ? <ExploreProjectsPage /> : <CommunityFeedSection />}</div>;
};
