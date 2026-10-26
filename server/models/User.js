import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const contributionStatsSchema = new mongoose.Schema(
  {
    projectsCreated: { type: Number, default: 0 },
    projectsJoined: { type: Number, default: 0 },
    tasksCompleted: { type: Number, default: 0 }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    avatar: { type: String, default: "" },
    bio: { type: String, default: "", maxlength: 500 },
    pronouns: { type: String, enum: ["He/Him", "She/Her", ""], default: "" },
    headline: { type: String, default: "", maxlength: 140 },
    college: { type: String, default: "", maxlength: 160 },
    company: { type: String, default: "", maxlength: 160 },
    location: { type: String, default: "", maxlength: 120 },
    skills: [{ type: String, trim: true }],
    github: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    contributionStats: { type: contributionStatsSchema, default: () => ({}) },
    createdProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: "Project" }],
    joinedProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: "Project" }]
    ,followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
    ,following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
  },
  { timestamps: true }
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password") || this.$locals.passwordAlreadyHashed) {
    return next();
  }

  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model("User", userSchema);
