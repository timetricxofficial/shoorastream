import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Match from "@/models/Match";
import { getUserFromRequest } from "@/lib/auth";

// GET — List user's matches
export async function GET(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const cursor = searchParams.get('cursor');

    const query = { userId: user.userId };
    if (cursor) {
      query._id = { $lt: cursor };
    }

    const matches = await Match.find(query)
      .sort({ _id: -1 })
      .limit(20)
      .lean();

    const hasMore = matches.length === 20;
    const nextCursor = hasMore ? matches[matches.length - 1]._id : null;

    return NextResponse.json({ matches, nextCursor }, { status: 200 });
  } catch (error) {
    console.error("Fetch matches error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST — Create a new match
export async function POST(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const { sportType, teamAName, teamBName } = await request.json();

    const match = await Match.create({
      userId: user.userId,
      sportType: sportType || "general",
      teamA: { name: teamAName || "Team A", score: 0 },
      teamB: { name: teamBName || "Team B", score: 0 },
      mode: "live",
      version: 1,
    });

    return NextResponse.json(
      { message: "Match created", match },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create match error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
