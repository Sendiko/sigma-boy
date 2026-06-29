import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("session");
    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ authenticated: false });
    }

    const userData = JSON.parse(sessionCookie.value);
    return NextResponse.json({
      authenticated: true,
      user: userData,
    });
  } catch (error: any) {
    return NextResponse.json({ authenticated: false });
  }
}
