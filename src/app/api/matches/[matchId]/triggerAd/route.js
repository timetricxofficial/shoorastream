import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Match from "@/models/Match";

// POST — Trigger an ad or a player profile flash
export async function POST(request, { params }) {
  try {
    await connectDB();
    const { matchId } = await params;
    const body = await request.json();

    const match = await Match.findById(matchId);
    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }

    if (body.triggerProfile) {
      // Trigger a stunning player stats highlight
      match.mode = "playerProfile";
      match.activePlayerProfile = {
        playerId: body.playerId,
        teamId: body.teamId,
        duration: 8000, // Show for 8 seconds
      };
    } else {
      // Trigger normal standard advertisement
      const { name, type, url, publicId, duration, autoReturn } = body;
      match.mode = "animation";
      match.activeAd = {
        name: name || "Ad",
        mediaType: type || "video",
        url,
        publicId: publicId || "",
        duration: duration || 5000,
        autoReturn: autoReturn !== false,
      };
    }

    match.version += 1;
    await match.save();

    return NextResponse.json(
      { message: "Trigger action activated", version: match.version },
      { status: 200 }
    );
  } catch (error) {
    console.error("Trigger action error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
