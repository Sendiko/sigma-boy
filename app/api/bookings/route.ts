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
    const { courtId, startTime, duration, type, bookingDate } = body;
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

    const todayStr = new Date().toISOString().split("T")[0];
    const dateVal = bookingDate || todayStr;

    // Validate that court is Available
    const courtDetails = await dbQueryOne("SELECT status FROM courts WHERE id = ?", [courtId]);
    if (courtDetails && courtDetails.status !== "Available") {
      return NextResponse.json(
        { error: `Cannot book: Court is currently marked as ${courtDetails.status}.` },
        { status: 409 }
      );
    }

    // Overlap validation
    const existingBookings = await dbQuery(
      "SELECT startTime, duration, playerName FROM bookings WHERE courtId = ? AND bookingDate = ?",
      [courtId, dateVal]
    );

    const parseTimeToDecimal = (timeStr: string): number => {
      const [h, m] = timeStr.split(":").map(Number);
      return h + m / 60;
    };

    const getDurationHours = (durStr: string): number => {
      if (durStr.includes("3 Hours") || durStr.includes("180 mins")) return 3;
      if (durStr.includes("2 Hours") || durStr.includes("120 mins")) return 2;
      if (durStr.includes("1.5 Hours") || durStr.includes("90 mins")) return 1.5;
      return 1;
    };

    const newStart = parseTimeToDecimal(startTime);
    const newDur = getDurationHours(duration);
    const newEnd = newStart + newDur;

    for (const eb of existingBookings) {
      const extStart = parseTimeToDecimal(eb.startTime);
      const extDur = getDurationHours(eb.duration);
      const extEnd = extStart + extDur;

      if (newStart < extEnd && newEnd > extStart) {
        return NextResponse.json(
          { error: `Conflict: Court is already booked by ${eb.playerName} from ${eb.startTime} for ${eb.duration}.` },
          { status: 409 }
        );
      }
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
      INSERT INTO bookings (id, playerName, courtId, courtName, startTime, duration, type, status, bookingDate)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [id, playerName, courtId, courtName, startTime, duration, sessionType, status, dateVal]);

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
      bookingDate: dateVal,
    };

    return NextResponse.json(newBooking);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
