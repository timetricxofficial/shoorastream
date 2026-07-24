import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Match from "@/models/Match";

// POST — Update timer for a match and increment version
export async function POST(request, { params }) {
  try {
    await connectDB();
    const { matchId } = await params;
    const { action, seconds, target = "timer", label = "" } = await request.json();

    const match = await Match.findById(matchId);
    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }

    // Explicitly initialize if missing (Mongoose lean() vs document)
    if (!match.timer) {
      match.timer = { initialSeconds: 0, remainingSeconds: 0, isRunning: false, updatedAt: new Date() };
    }
    if (!match.extraTimer) {
      match.extraTimer = { initialSeconds: 0, remainingSeconds: 0, isRunning: false, updatedAt: new Date(), label: "" };
    }

    const now = new Date();
    // We use match[target] but we must ensure target is valid
    if (target !== "timer" && target !== "extraTimer") {
        return NextResponse.json({ error: "Invalid target" }, { status: 400 });
    }

    const t = match[target];

    if (action === "start") {
      t.isRunning = true;
      t.updatedAt = now;
    } else if (action === "pause") {
      if (t.isRunning) {
        const elapsed = Math.floor((now - new Date(t.updatedAt)) / 1000);
        t.remainingSeconds = Math.max(0, t.remainingSeconds - elapsed);
        t.isRunning = false;
        t.updatedAt = now;
      }
    } else if (action === "reset") {
      t.remainingSeconds = t.initialSeconds;
      t.isRunning = false;
      t.updatedAt = now;
    } else if (action === "set") {
      const val = parseInt(seconds);
      if (!isNaN(val)) {
        t.initialSeconds = val;
        t.remainingSeconds = val;
      }
      t.isRunning = false;
      t.updatedAt = now;
      if (label) t.label = label;
    } else if (action === "sync") {
        if (t.isRunning) {
            const elapsed = Math.floor((now - new Date(t.updatedAt)) / 1000);
            t.remainingSeconds = Math.max(0, t.remainingSeconds - elapsed);
            t.updatedAt = now;
        }
    } else if (action === "stop") {
        t.isRunning = false;
        t.remainingSeconds = 0;
        t.initialSeconds = 0;
        t.label = "";
        t.updatedAt = now;
    }

    match.markModified(target);
    match.version += 1;
    await match.save();

    return NextResponse.json({
        message: "Timer updated",
        [target]: t,
        version: match.version,
    });
  } catch (error) {
    console.error("Update timer error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
