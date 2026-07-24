import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Match from "@/models/Match";

// POST — Update score for a team and increment version
export async function POST(request, { params }) {
  try {
    await connectDB();
    const { matchId } = await params;
    const { team, action, value } = await request.json();

    // team: "teamA" or "teamB"
    // action: "increment" | "decrement" | "set"
    // value: number (for "set" action)

    const update = { $inc: { version: 1 } };
    
    if (action === "increment") {
      update.$inc[`${team}.score`] = 1;
    } else if (action === "decrement") {
      // We use findOneAndUpdate with a condition or just $inc -1
      // To keep it simple and match previous logic of Math.max(0):
      const currentMatch = await Match.findById(matchId);
      if (!currentMatch) return NextResponse.json({ error: "Match not found" }, { status: 404 });
      const newScore = Math.max(0, (currentMatch[team].score || 0) - 1);
      update.$set = { [`${team}.score`]: newScore };
      delete update.$inc[`${team}.score`]; // ensure no conflict
    } else if (action === "set" && typeof value === "number") {
      update.$set = { [`${team}.score`]: Math.max(0, value) };
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const match = await Match.findByIdAndUpdate(
      matchId,
      update,
      { new: true }
    );

    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }

    return NextResponse.json(
      {
        message: "Score updated",
        teamA: match.teamA,
        teamB: match.teamB,
        version: match.version,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update score error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
