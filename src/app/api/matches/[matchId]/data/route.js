import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Match from "@/models/Match";

// GET — Full match data (used after version change detected)
export async function GET(request, { params }) {
  try {
    await connectDB();
    const { matchId } = await params;

    const match = await Match.findById(matchId).lean();
    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }

    return NextResponse.json({ match }, { status: 200 });
  } catch (error) {
    console.error("Fetch match data error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST — Return to live mode after ad ends
export async function POST(request, { params }) {
  try {
    await connectDB();
    const { matchId } = await params;

    const match = await Match.findById(matchId);
    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }

    match.mode = "live";
    match.activeAd = null;
    match.version += 1;
    await match.save();

    return NextResponse.json(
      { message: "Returned to live", version: match.version },
      { status: 200 }
    );
  } catch (error) {
    console.error("Return to live error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
