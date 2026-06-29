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

    const rows = await dbQuery("SELECT * FROM inventory");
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
    
    // RBAC: Only admin role can add products
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Only administrators can add inventory products" }, { status: 403 });
    }

    const body = await request.json();
    const { name, category, stockLevel, sku } = body;

    if (!name || !category) {
      return NextResponse.json({ error: "Missing required fields: name, category" }, { status: 400 });
    }

    const level = stockLevel !== undefined ? Number(stockLevel) : 0;
    const status = level === 0 ? "Out of Stock" : level <= 10 ? "Low Stock" : "In Stock";
    const itemSku = sku || `SKU-${Math.floor(100 + Math.random() * 900)}`;

    const id = `i-${Date.now()}`;

    await dbExecute(`
      INSERT INTO inventory (id, name, category, stockLevel, sku, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [id, name, category, level, itemSku, status]);

    // Log this action in activities
    const activityId = `a-${Date.now()}`;
    await dbExecute(`
      INSERT INTO activities (id, description, icon, createdAt)
      VALUES (?, ?, ?, ?)
    `, [
      activityId,
      `Added new inventory item: ${name} (${level} units).`,
      "inventory_2",
      Date.now()
    ]);

    const newItem = {
      id,
      name,
      category,
      stockLevel: level,
      sku: itemSku,
      status,
    };

    return NextResponse.json(newItem);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
