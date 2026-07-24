import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Match from "@/models/Match";

// GET — Lightweight version check for overlay polling
export async function GET(request, { params }) {
  try {
    await connectDB();
    const { matchId } = await params;

    const match = await Match.findById(matchId).select("version").lean();
    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }

    return NextResponse.json({ version: match.version }, { status: 200 });
  } catch (error) {
    console.error("Version check error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
