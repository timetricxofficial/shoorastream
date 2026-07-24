import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Match from "@/models/Match";

export async function POST(request, { params }) {
  try {
    await connectDB();
    const { matchId } = await params;
    const { x, y } = await request.json();

    const match = await Match.findById(matchId);
    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }

    match.overlayPosition = { x, y };
    match.version += 1;
    await match.save();

    return NextResponse.json(
      { message: "Position updated", version: match.version, overlayPosition: match.overlayPosition },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update position error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
