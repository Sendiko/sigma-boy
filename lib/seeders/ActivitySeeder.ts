import { BaseSeeder } from "./BaseSeeder";

export type ActivitySeed = {
  id: string;
  description: string;
  icon: string;
  createdAt: number;
};

export class ActivitySeeder extends BaseSeeder<ActivitySeed> {
  seed(): ActivitySeed[] {
    const now = Date.now();

    return [
      {
        id: "a-1",
        description: "Won a match against David K. (21-18, 21-15)",
        icon: "emoji_events",
        createdAt: now - 2 * 60 * 60 * 1000,
      },
      {
        id: "a-2",
        description: "Booked a session for Thursday evening on Court 4.",
        icon: "bookmark_added",
        createdAt: now - 24 * 60 * 60 * 1000,
      },
      {
        id: "a-3",
        description: "Renewed Pro Membership for 3 months.",
        icon: "payments",
        createdAt: now - 3 * 24 * 60 * 60 * 1000,
      },
    ];
  }
}
