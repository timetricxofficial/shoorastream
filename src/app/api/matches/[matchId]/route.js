import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Match from "@/models/Match";
import { getUserFromRequest } from "@/lib/auth";

// DELETE — Delete a match
export async function DELETE(request, { params }) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { matchId } = await params;

    const match = await Match.findOneAndDelete({
      _id: matchId,
      userId: user.userId,
    });

    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }

    return NextResponse.json(
      { message: "Match deleted" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete match error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
