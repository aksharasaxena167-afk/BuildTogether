import { Project } from "../models/Project.js";
import { User } from "../models/User.js";

const scoreOverlap = (a = [], b = []) => {
  const source = new Set(a.map((item) => item.toLowerCase()));
  return b.reduce((score, item) => score + (source.has(item.toLowerCase()) ? 1 : 0), 0);
};

export const recommendProjectsForUser = async (user) => {
  const projects = await Project.find({
    _id: { $nin: [...user.createdProjects, ...user.joinedProjects] },
    status: { $in: ["Recruiting", "Building"] }
  })
    .populate("owner", "name avatar skills")
    .populate("members.user", "name avatar")
    .lean();

  return projects
    .map((project) => ({
      ...project,
      matchScore: scoreOverlap(user.skills, project.techStack) * 3 + scoreOverlap(user.skills, project.requiredRoles)
    }))
    .sort((a, b) => b.matchScore - a.matchScore || b.activityScore - a.activityScore)
    .slice(0, 8);
};

export const recommendTeammatesForUser = async (user) => {
  const users = await User.find({ _id: { $ne: user._id } })
    .select("name avatar bio skills github linkedin contributionStats")
    .lean();

  return users
    .map((candidate) => ({
      ...candidate,
      matchScore: scoreOverlap(user.skills, candidate.skills)
    }))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 10);
};
