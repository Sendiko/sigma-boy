import { NextResponse } from "next/server";
import { dbQueryOne, hashPassword } from "@/lib/db";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json({ error: "Missing username or password" }, { status: 400 });
    }

    const hashed = hashPassword(password);
    const user = await dbQueryOne(
      "SELECT id, username, role, profileId FROM users WHERE username = ? AND password = ?",
      [username, hashed]
    );

    if (!user) {
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
    }

    const sessionData = {
      userId: user.id,
      username: user.username,
      role: user.role,
      profileId: user.profileId,
    };

    const cookieStore = await cookies();
    cookieStore.set("session", JSON.stringify(sessionData), {
      httpOnly: true,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60, // 24 hours
    });

    return NextResponse.json(user);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
