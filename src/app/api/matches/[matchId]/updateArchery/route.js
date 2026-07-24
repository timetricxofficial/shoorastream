import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Match from "@/models/Match";

// POST — Update archery scoring (cumulative mode: each arrow adds directly to score)
export async function POST(request, { params }) {
  try {
    await connectDB();
    const { matchId } = await params;
    const { action, team, score } = await request.json();

    // ─── Initial Match Fetch ───
    const currentMatch = await Match.findById(matchId);
    if (!currentMatch) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }
    let match = currentMatch;

    const calculateTeamScore = (sets, teamKey) => {
      if (!sets) return 0;
      return sets.reduce((total, set) => {
        const arrows = set[teamKey] || [];
        return total + arrows.reduce((s, val) => s + (val || 0), 0);
      }, 0);
    };

    // ─── Actions ───
    if (!currentMatch.archery) {
      currentMatch.archery = {
        sets: [{ teamA: [], teamB: [], teamASetPoints: 0, teamBSetPoints: 0, winner: "" }],
        currentSetIndex: 0,
        isSetMode: false
      };
    }

    const arch = currentMatch.archery;
    const sIdx = arch.currentSetIndex;

    // Ensure the current set exists
    if (!arch.sets[sIdx]) {
      arch.sets[sIdx] = { teamA: [], teamB: [], teamASetPoints: 0, teamBSetPoints: 0, winner: "" };
    }

    if (action === "addArrow") {
      arch.sets[sIdx][team].push(score);

    } else if (action === "undoArrow") {
      if (arch.sets[sIdx][team].length > 0) {
        arch.sets[sIdx][team].pop();
      }

    } else if (action === "removeArrowByValue") {
      const scoreVal = parseInt(score);
      const arrowArr = arch.sets[sIdx][team] || [];
      const arrowIdx = arrowArr.lastIndexOf(scoreVal);
      
      if (arrowIdx > -1) {
        // Normal case: arrow found, remove it and re-calc
        arrowArr.splice(arrowIdx, 1);
        arch.sets[sIdx][team] = arrowArr;
      } else {
        // Edge case: arrow not found, but user wants to subtract points from total
        console.log(`[Archery] Score ${scoreVal} not found in arrows, performing manual subtraction from total score.`);
      }
      // Re-calculation will handle the rest, but if we want manual sub, we might need a separate field.
      // Actually, let's just subtract it from the total score directly if arrow not found.
      if (arrowIdx === -1) {
          currentMatch[team].score = Math.max(0, currentMatch[team].score - scoreVal);
      } else {
          currentMatch[team].score = calculateTeamScore(currentMatch.archery.sets, team);
      }

    } else if (action === "nextSet") {
      arch.currentSetIndex += 1;
      arch.sets.push({ teamA: [], teamB: [], teamASetPoints: 0, teamBSetPoints: 0, winner: "" });

    } else if (action === "resetArchery") {
      currentMatch.archery = {
        sets: [{ teamA: [], teamB: [], teamASetPoints: 0, teamBSetPoints: 0, winner: "" }],
        currentSetIndex: 0,
        isSetMode: false
      };
    }

    // ─── Post-Action Re-calculation ───
    // Only re-calculate if the action isn't a manual value removal that didn't find an arrow
    if (action !== "removeArrowByValue") {
      currentMatch.teamA.score = calculateTeamScore(currentMatch.archery.sets, "teamA");
      currentMatch.teamB.score = calculateTeamScore(currentMatch.archery.sets, "teamB");
    }
    currentMatch.version += 1;

    // IMPORTANT: Explicitly mark as modified
    currentMatch.markModified('archery');
    currentMatch.markModified('teamA');
    currentMatch.markModified('teamB');

    await currentMatch.save();

    return NextResponse.json({
      message: "Archery updated",
      match: currentMatch,
      teamA: currentMatch.teamA,
      teamB: currentMatch.teamB,
      version: currentMatch.version,
    });

  } catch (error) {
    console.error("Update archery error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
