import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Match from '@/models/Match';

export async function POST(request, { params }) {
  try {
    await connectDB();
    const { matchId } = await params;
    const { teamId, logoUrl, players } = await request.json();

    if (!['teamA', 'teamB'].includes(teamId)) {
      return NextResponse.json({ error: 'Invalid team identifier' }, { status: 400 });
    }

    const match = await Match.findById(matchId);
    if (!match) {
      return NextResponse.json({ error: 'Match not found' }, { status: 404 });
    }

    if (logoUrl !== undefined) {
      match[teamId].logoUrl = logoUrl;
    }
    
    if (players !== undefined && Array.isArray(players)) {
      match[teamId].players = players;
    }

    match.version += 1;
    await match.save();

    return NextResponse.json({
      message: 'Team updated successfully',
      team: match[teamId],
      version: match.version
    });
  } catch (error) {
    console.error('Update team error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
