import { NextResponse } from "next/server";
import { dbQuery, dbExecute } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rows = await dbQuery("SELECT * FROM activities ORDER BY createdAt DESC");
    
    const activities = rows.map((row) => ({
      id: row.id,
      description: row.description,
      icon: row.icon,
      createdAt: row.createdAt,
    }));
    
    return NextResponse.json(activities);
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
    const { description, icon } = body;
    
    if (!description || !icon) {
      return NextResponse.json({ error: "Missing description or icon" }, { status: 400 });
    }
    
    const id = `a-${Date.now()}`;
    const createdAt = Date.now();
    
    await dbExecute(`
      INSERT INTO activities (id, description, icon, createdAt)
      VALUES (?, ?, ?, ?)
    `, [id, description, icon, createdAt]);
    
    return NextResponse.json({ id, description, icon, createdAt });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
