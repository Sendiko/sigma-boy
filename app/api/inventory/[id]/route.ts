import { NextResponse } from "next/server";
import { dbQueryOne, dbExecute } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // RBAC: Only admin role can adjust stock
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Only administrators can adjust stock levels" }, { status: 403 });
    }

    const body = await request.json();
    const { stockLevel } = body;

    if (stockLevel === undefined) {
      return NextResponse.json({ error: "Missing stockLevel" }, { status: 400 });
    }

    const item = await dbQueryOne("SELECT * FROM inventory WHERE id = ?", [id]);
    if (!item) {
      return NextResponse.json({ error: "Inventory item not found" }, { status: 404 });
    }

    const level = Number(stockLevel);
    const status = level === 0 ? "Out of Stock" : level <= 10 ? "Low Stock" : "In Stock";

    await dbExecute(`
      UPDATE inventory
      SET stockLevel = ?, status = ?
      WHERE id = ?
    `, [level, status, id]);

    // Log the adjustment action in activities
    const activityId = `a-${Date.now()}`;
    await dbExecute(`
      INSERT INTO activities (id, description, icon, createdAt)
      VALUES (?, ?, ?, ?)
    `, [
      activityId,
      `Adjusted stock of ${item.name} to ${level} units.`,
      "inventory",
      Date.now()
    ]);

    const updatedItem = {
      ...item,
      stockLevel: level,
      status,
    };

    return NextResponse.json(updatedItem);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
