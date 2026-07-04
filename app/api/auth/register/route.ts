import { NextResponse } from "next/server";
import { dbQueryOne, dbExecute, hashPassword } from "@/lib/db";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { generateToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username, password, name } = body;

    // Validate required fields
    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 }
      );
    }

    // Check if username already exists
    const existingUser = await dbQueryOne(
      "SELECT id FROM users WHERE username = ?",
      [username]
    );

    if (existingUser) {
      return NextResponse.json(
        { error: "Username already exists" },
        { status: 409 }
      );
    }

    // Create profile
    const profileId = randomUUID();
    await dbExecute(
      "INSERT INTO profile (id, name) VALUES (?, ?)",
      [profileId, name || username]
    );

    // Create user
    const userId = randomUUID();
    const hashedPassword = hashPassword(password);
    await dbExecute(
      "INSERT INTO users (id, username, password, role, profileId) VALUES (?, ?, ?, ?, ?)",
      [userId, username, hashedPassword, "user", profileId]
    );

    // Create session data
    const sessionData = {
      userId,
      username,
      role: "user" as const,
      profileId,
    };

    // Generate JWT token for mobile apps
    const token = generateToken(sessionData);

    // Set session cookie for web clients
    const cookieStore = await cookies();
    cookieStore.set("session", JSON.stringify(sessionData), {
      httpOnly: true,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60, // 24 hours
    });

    return NextResponse.json(
      {
        message: "User registered successfully",
        user: {
          id: userId,
          username,
          role: "user",
          profileId,
        },
        token, // Send token for mobile apps
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: error.message || "Registration failed" },
      { status: 500 }
    );
  }
}
