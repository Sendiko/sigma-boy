import { BaseSeeder } from "./BaseSeeder";

export type ProfileSeed = {
  id: string;
  name: string;
  membership: string;
  bio: string;
  avatar: string;
  matchesPlayed: number;
  winRate: number;
  speed: number;
  stamina: number;
  accuracy: number;
  agility: number;
};

export class ProfileSeeder extends BaseSeeder<ProfileSeed> {
  seed(): ProfileSeed[] {
    return [
      {
        id: "default",
        name: "Alex Mercer",
        membership: "Pro Member",
        bio: "Aggressive baseline player. Focus on stamina and shot accuracy. Managing team 'Sigma Strikers'.",
        avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuD2a4tJyQghEBhkZ2w6e4ON4qH4CPxEV_7QmH-KPzGkrykXp1yeKfNZ6LEUB-zlDasYXRSrDNeKzWC9fo3P5IcrNyZxLqz8RbHx_lSb9OVNe32oc8VBmPZ0TQfi0stYdz6YroA2zv5dAUHt_52ElaYmbYzNwVfweZimXGjr46swSNmzgWGcp-53UsaMjgxTGIC-98gSdiBU-iHWRscDsAc8FI0hEtBXsbbTIoUu5K2CTSlCzCY4dR6BVyRhyTuR8nBw-NJPuxAtwYrN",
        matchesPlayed: 142,
        winRate: 68,
        speed: 85,
        stamina: 90,
        accuracy: 75,
        agility: 80,
      },
      {
        id: "admin",
        name: "Arena Admin",
        membership: "Staff Admin",
        bio: "Chief administrator for Sigma Arena. Oversees bookings, equipment inventory, and player membership status.",
        avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuD2a4tJyQghEBhkZ2w6e4ON4qH4CPxEV_7QmH-KPzGkrykXp1yeKfNZ6LEUB-zlDasYXRSrDNeKzWC9fo3P5IcrNyZxLqz8RbHx_lSb9OVNe32oc8VBmPZ0TQfi0stYdz6YroA2zv5dAUHt_52ElaYmbYzNwVfweZimXGjr46swSNmzgWGcp-53UsaMjgxTGIC-98gSdiBU-iHWRscDsAc8FI0hEtBXsbbTIoUu5K2CTSlCzCY4dR6BVyRhyTuR8nBw-NJPuxAtwYrN",
        matchesPlayed: 0,
        winRate: 0,
        speed: 95,
        stamina: 95,
        accuracy: 95,
        agility: 95,
      },
    ];
  }
}
