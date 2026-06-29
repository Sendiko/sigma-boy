import { NextResponse, NextRequest } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { dbQuery, dbExecute, dbQueryOne } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET /api/courts - Retrieve all courts
export async function GET(request: NextRequest) {
  try {
    const courts = await dbQuery("SELECT * FROM courts ORDER BY id ASC");
    // SQLite returns isPremium as 0/1, map it to boolean for the client
    const mappedCourts = courts.map((c) => ({
      ...c,
      isPremium: Boolean(c.isPremium),
    }));
    return NextResponse.json(mappedCourts);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST /api/courts - Create a new court (Admin only)
export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const { id, name, isPremium, status } = body;

    if (!id || !name) {
      return NextResponse.json({ error: "Missing required fields: id, name" }, { status: 400 });
    }

    // Check if court already exists
    const existing = await dbQueryOne("SELECT id FROM courts WHERE id = ?", [id]);
    if (existing) {
      return NextResponse.json({ error: `Court with ID ${id} already exists` }, { status: 409 });
    }

    const premiumVal = isPremium ? 1 : 0;
    const statusVal = status || "Available";

    await dbExecute(
      "INSERT INTO courts (id, name, isPremium, status) VALUES (?, ?, ?, ?)",
      [id, name, premiumVal, statusVal]
    );

    // Log this action in activities
    const activityId = `a-${Date.now()}`;
    await dbExecute(
      "INSERT INTO activities (id, description, icon, createdAt) VALUES (?, ?, ?, ?)",
      [activityId, `Added new court: ${name} (${id}).`, "add_circle", Date.now()]
    );

    return NextResponse.json({
      id,
      name,
      isPremium: Boolean(isPremium),
      status: statusVal,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
