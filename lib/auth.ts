import { cookies } from "next/headers";

export interface SessionUser {
  userId: string;
  username: string;
  role: "admin" | "user";
  profileId: string;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get("session")?.value;
    if (!session) return null;
    return JSON.parse(session) as SessionUser;
  } catch {
    return null;
  }
}
