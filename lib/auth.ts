import { cookies, headers } from "next/headers";
import jwt from "jsonwebtoken";

export interface SessionUser {
  userId: string;
  username: string;
  role: "admin" | "user";
  profileId: string;
}

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

// Generate JWT token
export function generateToken(user: SessionUser): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: "24h" });
}

// Verify JWT token
export function verifyToken(token: string): SessionUser | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionUser;
  } catch {
    return null;
  }
}

// Get session from either cookie (web) or Bearer token (mobile)
export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const headersList = await headers();
    
    // Try to get token from Authorization header (mobile)
    const authHeader = headersList.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const user = verifyToken(token);
      if (user) return user;
    }

    // Fall back to session cookie (web)
    const cookieStore = await cookies();
    const session = cookieStore.get("session")?.value;
    if (!session) return null;
    return JSON.parse(session) as SessionUser;
  } catch {
    return null;
  }
}
