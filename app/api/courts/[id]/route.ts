import { NextResponse, NextRequest } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { dbExecute, dbQueryOne } from "@/lib/db";

export const dynamic = "force-dynamic";

// PATCH /api/courts/[id] - Update court details (Admin only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const { name, isPremium, status } = body;

    // Check if court exists
    const court = await dbQueryOne("SELECT * FROM courts WHERE id = ?", [id]);
    if (!court) {
      return NextResponse.json({ error: "Court not found" }, { status: 404 });
    }

    const updatedName = name !== undefined ? name : court.name;
    const updatedPremium = isPremium !== undefined ? (isPremium ? 1 : 0) : court.isPremium;
    const updatedStatus = status !== undefined ? status : court.status;

    await dbExecute(
      "UPDATE courts SET name = ?, isPremium = ?, status = ? WHERE id = ?",
      [updatedName, updatedPremium, updatedStatus, id]
    );

    // Log this action in activities
    const activityId = `a-${Date.now()}`;
    await dbExecute(
      "INSERT INTO activities (id, description, icon, createdAt) VALUES (?, ?, ?, ?)",
      [activityId, `Updated court details for ${id}.`, "edit", Date.now()]
    );

    return NextResponse.json({
      id,
      name: updatedName,
      isPremium: Boolean(updatedPremium),
      status: updatedStatus,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE /api/courts/[id] - Delete a court and cascade its bookings (Admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const { id } = await params;

    // Check if court exists
    const court = await dbQueryOne("SELECT name FROM courts WHERE id = ?", [id]);
    if (!court) {
      return NextResponse.json({ error: "Court not found" }, { status: 404 });
    }

    // Cascade delete: delete bookings associated with this court first
    await dbExecute("DELETE FROM bookings WHERE courtId = ?", [id]);

    // Delete the court itself
    await dbExecute("DELETE FROM courts WHERE id = ?", [id]);

    // Log this action in activities
    const activityId = `a-${Date.now()}`;
    await dbExecute(
      "INSERT INTO activities (id, description, icon, createdAt) VALUES (?, ?, ?, ?)",
      [activityId, `Deleted court ${court.name} (${id}) and cancelled all its reservations.`, "delete", Date.now()]
    );

    return NextResponse.json({ success: true, message: `Court ${id} deleted successfully` });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
