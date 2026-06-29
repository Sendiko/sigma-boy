import { NextResponse } from "next/server";
import { dbQueryOne, dbExecute } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const row = await dbQueryOne("SELECT * FROM profile WHERE id = ?", [user.profileId]);
    if (!row) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }
    const profile = {
      name: row.name,
      membership: row.membership,
      bio: row.bio,
      avatar: row.avatar,
      matchesPlayed: row.matchesPlayed,
      winRate: row.winRate,
      skills: {
        speed: row.speed,
        stamina: row.stamina,
        accuracy: row.accuracy,
        agility: row.agility,
      },
    };
    return NextResponse.json(profile);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    // Select existing user profile first to merge
    const row = await dbQueryOne("SELECT * FROM profile WHERE id = ?", [user.profileId]);
    if (!row) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const name = body.name !== undefined ? body.name : row.name;
    const membership = body.membership !== undefined ? body.membership : row.membership;
    const bio = body.bio !== undefined ? body.bio : row.bio;
    const avatar = body.avatar !== undefined ? body.avatar : row.avatar;
    const matchesPlayed = body.matchesPlayed !== undefined ? body.matchesPlayed : row.matchesPlayed;
    const winRate = body.winRate !== undefined ? body.winRate : row.winRate;

    // Skills can be nested under body.skills or body directly
    const speed = body.skills?.speed !== undefined ? body.skills.speed : row.speed;
    const stamina = body.skills?.stamina !== undefined ? body.skills.stamina : row.stamina;
    const accuracy = body.skills?.accuracy !== undefined ? body.skills.accuracy : row.accuracy;
    const agility = body.skills?.agility !== undefined ? body.skills.agility : row.agility;

    await dbExecute(`
      UPDATE profile
      SET name = ?, membership = ?, bio = ?, avatar = ?, matchesPlayed = ?, winRate = ?, speed = ?, stamina = ?, accuracy = ?, agility = ?
      WHERE id = ?
    `, [name, membership, bio, avatar, matchesPlayed, winRate, speed, stamina, accuracy, agility, user.profileId]);

    // Log the profile update action
    const activityId = `a-${Date.now()}`;
    await dbExecute(`
      INSERT INTO activities (id, description, icon, createdAt)
      VALUES (?, ?, ?, ?)
    `, [
      activityId,
      `Updated user profile details for ${name}.`,
      "account_circle",
      Date.now()
    ]);

    const updatedProfile = {
      name,
      membership,
      bio,
      avatar,
      matchesPlayed,
      winRate,
      skills: {
        speed,
        stamina,
        accuracy,
        agility,
      },
    };

    return NextResponse.json(updatedProfile);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
