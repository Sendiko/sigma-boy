import { NextResponse } from "next/server";
import { dbQuery, dbQueryOne, dbExecute } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rows = await dbQuery("SELECT * FROM bookings");
    return NextResponse.json(rows);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { courtId, startTime, duration, type } = body;
    let { playerName } = body;

    if (!courtId || !startTime || !duration) {
      return NextResponse.json({ error: "Missing required fields: courtId, startTime, duration" }, { status: 400 });
    }

    // Resolve player name based on role
    if (user.role !== "admin") {
      const profile = await dbQueryOne("SELECT name FROM profile WHERE id = ?", [user.profileId]);
      playerName = profile?.name || "Walk-in Guest";
    } else {
      playerName = playerName || "Walk-in Guest";
    }

    const courtsMap: { [key: string]: string } = {
      C1: "Court 1 (Premium)",
      C2: "Court 2",
      C3: "Court 3",
      C4: "Court 4 (Premium)",
      C5: "Court 5",
      C6: "Court 6",
    };
    const courtName = courtsMap[courtId] || `Court ${courtId.replace("C", "")}`;
    const sessionType = type || "Practice Session";
    
    const id = `b-${Date.now()}`;
    const status = "Confirmed";

    await dbExecute(`
      INSERT INTO bookings (id, playerName, courtId, courtName, startTime, duration, type, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [id, playerName, courtId, courtName, startTime, duration, sessionType, status]);

    // Log this action in activities
    const activityId = `a-${Date.now()}`;
    await dbExecute(`
      INSERT INTO activities (id, description, icon, createdAt)
      VALUES (?, ?, ?, ?)
    `, [
      activityId,
      `Booked ${courtName} at ${startTime} (${duration}) for ${playerName}.`,
      "bookmark_added",
      Date.now()
    ]);

    const newBooking = {
      id,
      playerName,
      courtId,
      courtName,
      startTime,
      duration,
      type: sessionType,
      status,
    };

    return NextResponse.json(newBooking);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
