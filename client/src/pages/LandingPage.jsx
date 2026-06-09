import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, MessagesSquare, Sparkles, UsersRound } from "lucide-react";

const features = [
  ["Find the right project", "Search by stack, role, category, difficulty, and activity signal."],
  ["Build with a real team", "Apply, accept teammates, manage members, and keep every workspace moving."],
  ["Collaborate live", "Project chat, typing, online users, tasks, announcements, and notifications."]
];

export const LandingPage = () => (
  <main>
    <section className="section grid min-h-[calc(100vh-5rem)] items-center gap-10 py-12 lg:grid-cols-[1.05fr_.95fr]">
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-sm text-slate-300">
          <Sparkles size={15} /> Ship serious side projects with serious collaborators
        </div>
        <h1 className="mt-6 max-w-4xl text-5xl font-black leading-tight tracking-tight text-white md:text-7xl">
          BuildTogether
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
          A founder-grade collaboration layer for students, developers, and hackathon teams moving from idea to launched proof.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/register" className="btn-primary">
            Create your workspace <ArrowRight size={17} />
          </Link>
          <Link to="/login" className="btn-ghost">I already have a team</Link>
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="glass rounded-2xl p-5">
        <div className="rounded-xl border border-white/10 bg-panel p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-300">OpenStudy Rooms</span>
            <span className="rounded-full bg-mint/15 px-3 py-1 text-xs text-mint">Recruiting</span>
          </div>
          <div className="mt-5 grid gap-3">
            {["Realtime presence", "Task board", "Demo polish"].map((task, index) => (
              <div key={task} className="flex items-center justify-between rounded-lg bg-white/[0.06] p-4">
                <span className="text-sm text-slate-200">{task}</span>
                <span className="text-xs text-slate-500">Sprint {index + 1}</span>
              </div>
            ))}
          </div>
          <div className="mt-5 flex gap-3">
            <div className="flex-1 rounded-xl bg-brand/15 p-4">
              <UsersRound className="text-brand" />
              <p className="mt-3 text-2xl font-bold">12k+</p>
              <p className="text-sm text-slate-400">matches scored</p>
            </div>
            <div className="flex-1 rounded-xl bg-mint/15 p-4">
              <MessagesSquare className="text-mint" />
              <p className="mt-3 text-2xl font-bold">Live</p>
              <p className="text-sm text-slate-400">team rooms</p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
    <section className="section grid gap-4 pb-16 md:grid-cols-3">
      {features.map(([title, description]) => (
        <div key={title} className="glass rounded-xl p-6">
          <h3 className="text-lg font-bold">{title}</h3>
          <p className="mt-3 text-sm leading-6 text-slate-400">{description}</p>
        </div>
      ))}
    </section>
    <section className="section pb-20">
      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-center">
        <p className="text-lg font-semibold">“BuildTogether feels like GitHub, Discord, and a focused PM tool agreed to cooperate.”</p>
        <p className="mt-3 text-sm text-slate-500">Aarav, hackathon organizer</p>
      </div>
    </section>
  </main>
);
