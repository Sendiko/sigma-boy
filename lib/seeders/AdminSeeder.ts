import { BaseSeeder } from "./BaseSeeder";

export type AdminSeed = {
  id: string;
  username: string;
  password: string;
  role: string;
  profileId: string;
};

export class AdminSeeder extends BaseSeeder<AdminSeed> {
  seed(): AdminSeed[] {
    return [
      {
        id: "u-1",
        username: process.env.SEED_ADMIN_USERNAME || "admin",
        password: process.env.SEED_ADMIN_PASSWORD || "admin123",
        role: "admin",
        profileId: "admin",
      },
    ];
  }
}
