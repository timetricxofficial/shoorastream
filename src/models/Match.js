import mongoose from "mongoose";

const PlayerSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  photoUrl: { type: String, default: "" },
  stats: { type: String, default: "" }, // Custom short text like '5 Goals' or '2 Wickets'
});

const MatchSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    sportType: {
      type: String,
      default: "general",
      trim: true,
    },
    teamA: {
      name: { type: String, required: true, default: "Team A" },
      logoUrl: { type: String, default: "" },
      players: { type: [PlayerSchema], default: [] },
      score: { type: Number, default: 0 },
    },
    teamB: {
      name: { type: String, required: true, default: "Team B" },
      logoUrl: { type: String, default: "" },
      players: { type: [PlayerSchema], default: [] },
      score: { type: Number, default: 0 },
    },
    mode: {
      type: String,
      enum: ["live", "animation", "playerProfile"], // Added playerProfile mode
      default: "live",
    },
    activeAd: {
      name: String,
      mediaType: String,
      url: String,
      publicId: String,
      duration: Number,
      autoReturn: Boolean,
    },
    activePlayerProfile: {
      playerId: String,
      teamId: String, // 'teamA' or 'teamB'
      duration: Number, // Automatic return timeout
    },
    overlayPosition: {
      x: { type: Number, default: 50 }, // percentage left
      y: { type: Number, default: 10 }, // percentage top
      scale: { type: Number, default: 1 }, // scoreboard zoom/size
    },
    timer: {
      initialSeconds: { type: Number, default: 0 },
      remainingSeconds: { type: Number, default: 0 },
      isRunning: { type: Boolean, default: false },
      updatedAt: { type: Date, default: Date.now },
    },
    extraTimer: {
      initialSeconds: { type: Number, default: 0 },
      remainingSeconds: { type: Number, default: 0 },
      isRunning: { type: Boolean, default: false },
      updatedAt: { type: Date, default: Date.now },
      label: { type: String, default: "" },
    },
    archery: {
      sets: [{
        teamA: { type: [Number], default: [] },
        teamB: { type: [Number], default: [] },
        teamASetPoints: { type: Number, default: 0 },
        teamBSetPoints: { type: Number, default: 0 },
        winner: { type: String, default: "" }, // 'teamA', 'teamB', 'draw'
      }],
      currentSetIndex: { type: Number, default: 0 },
      targetArrowsPerSet: { type: Number, default: 3 },
      isSetMode: { type: Boolean, default: true },
    },
    version: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Match_V3 || mongoose.model("Match_V3", MatchSchema, "matches");
