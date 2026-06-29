import { NextResponse } from "next/server";
import { dbQueryOne, dbExecute } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Find booking first to verify ownership and log details
    const booking = await dbQueryOne("SELECT * FROM bookings WHERE id = ?", [id]);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // RBAC ownership check: Admin can cancel any booking. Users can only cancel their own bookings
    if (user.role !== "admin") {
      const profile = await dbQueryOne("SELECT name FROM profile WHERE id = ?", [user.profileId]);
      const currentProfileName = profile?.name || "";
      if (booking.playerName.toLowerCase() !== currentProfileName.toLowerCase()) {
        return NextResponse.json({ error: "Forbidden: You cannot cancel another player's booking" }, { status: 403 });
      }
    }

    await dbExecute("DELETE FROM bookings WHERE id = ?", [id]);

    // Log the cancellation in activities
    const activityId = `a-${Date.now()}`;
    await dbExecute(`
      INSERT INTO activities (id, description, icon, createdAt)
      VALUES (?, ?, ?, ?)
    `, [
      activityId,
      `Cancelled booking for ${booking.playerName} on ${booking.courtName}.`,
      "cancel",
      Date.now()
    ]);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
