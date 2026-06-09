import "dotenv/config";
import mongoose from "mongoose";
import { Application } from "../models/Application.js";
import { Message } from "../models/Message.js";
import { Notification } from "../models/Notification.js";
import { Project } from "../models/Project.js";
import { Task } from "../models/Task.js";
import { User } from "../models/User.js";

await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/buildtogether");

await Promise.all([
  User.deleteMany({}),
  Project.deleteMany({}),
  Application.deleteMany({}),
  Task.deleteMany({}),
  Message.deleteMany({}),
  Notification.deleteMany({})
]);

const [maya, leo, arya, nina] = await User.create([
  {
    name: "Maya Chen",
    email: "maya@buildtogether.dev",
    password: "Password123!",
    bio: "Full-stack builder shipping thoughtful learning tools.",
    skills: ["React", "Node.js", "MongoDB", "Product Design"],
    github: "https://github.com/mayac",
    linkedin: "https://linkedin.com/in/mayac"
  },
  {
    name: "Leo Patel",
    email: "leo@buildtogether.dev",
    password: "Password123!",
    bio: "Backend engineer interested in real-time collaboration systems.",
    skills: ["Express", "Socket.io", "MongoDB", "DevOps"]
  },
  {
    name: "Arya Singh",
    email: "arya@buildtogether.dev",
    password: "Password123!",
    bio: "Mobile-first frontend engineer and hackathon captain.",
    skills: ["React", "Tailwind", "UX", "Firebase"]
  },
  {
    name: "Nina Brooks",
    email: "nina@buildtogether.dev",
    password: "Password123!",
    bio: "AI prototyper focused on student productivity.",
    skills: ["Python", "AI", "React", "Product"]
  }
]);

const projects = await Project.create([
  {
    title: "OpenStudy Rooms",
    description: "A Discord-like study room product with live focus sessions, team goals, and accountability dashboards.",
    category: "Education",
    techStack: ["React", "Node.js", "Socket.io", "MongoDB"],
    requiredRoles: ["Frontend Engineer", "Backend Engineer", "Product Designer"],
    difficulty: "Advanced",
    status: "Recruiting",
    owner: maya._id,
    members: [
      { user: maya._id, role: "Founder" },
      { user: leo._id, role: "Backend Engineer" }
    ],
    deadlines: { kickoff: new Date(), launch: new Date(Date.now() + 1000 * 60 * 60 * 24 * 21) },
    activityScore: 82,
    announcement: "Sprint planning is live. Pick up one onboarding task before Friday."
  },
  {
    title: "HackKit",
    description: "A toolkit for hackathon teams to scope ideas, split tasks, document demos, and submit polished project pages.",
    category: "Developer Tools",
    techStack: ["React", "Tailwind", "Express", "MongoDB"],
    requiredRoles: ["Frontend Engineer", "Growth Hacker", "UX Researcher"],
    difficulty: "Intermediate",
    status: "Building",
    owner: arya._id,
    members: [{ user: arya._id, role: "Founder" }],
    activityScore: 64
  },
  {
    title: "RepoMentor",
    description: "A contribution discovery platform that recommends beginner-friendly issues based on a developer's skills.",
    category: "Open Source",
    techStack: ["React", "Python", "AI", "GitHub API"],
    requiredRoles: ["AI Engineer", "Frontend Engineer", "Open Source Maintainer"],
    difficulty: "Advanced",
    status: "Recruiting",
    owner: nina._id,
    members: [{ user: nina._id, role: "Founder" }],
    activityScore: 73
  }
]);

await User.findByIdAndUpdate(maya._id, { createdProjects: [projects[0]._id], joinedProjects: [projects[0]._id] });
await User.findByIdAndUpdate(leo._id, { joinedProjects: [projects[0]._id] });
await User.findByIdAndUpdate(arya._id, { createdProjects: [projects[1]._id], joinedProjects: [projects[1]._id] });
await User.findByIdAndUpdate(nina._id, { createdProjects: [projects[2]._id], joinedProjects: [projects[2]._id] });

await Task.create([
  { title: "Design onboarding checklist", description: "Create a crisp first-run setup flow.", project: projects[0]._id, assignedTo: maya._id, createdBy: maya._id, status: "In Progress" },
  { title: "Wire Socket.io presence", description: "Broadcast online room members.", project: projects[0]._id, assignedTo: leo._id, createdBy: maya._id, status: "Review" },
  { title: "Build project scope wizard", description: "Turn hackathon prompts into scoped milestones.", project: projects[1]._id, assignedTo: arya._id, createdBy: arya._id, status: "Backlog" }
]);

await Message.create([
  { project: projects[0]._id, sender: maya._id, content: "Welcome to the workspace. Let’s keep today focused on onboarding and presence." },
  { project: projects[0]._id, sender: leo._id, content: "Presence events are wired locally. I’ll push task updates next." }
]);

console.log("Seed data inserted");
await mongoose.disconnect();
