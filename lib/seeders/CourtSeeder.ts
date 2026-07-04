import { BaseSeeder } from "./BaseSeeder";

export type CourtSeed = {
  id: string;
  name: string;
  isPremium: number;
  status: string;
};

export class CourtSeeder extends BaseSeeder<CourtSeed> {
  seed(): CourtSeed[] {
    return [
      { id: "C1", name: "Court 1", isPremium: 1, status: "Available" },
      { id: "C2", name: "Court 2", isPremium: 0, status: "Available" },
      { id: "C3", name: "Court 3", isPremium: 0, status: "Available" },
      { id: "C4", name: "Court 4", isPremium: 1, status: "Available" },
      { id: "C5", name: "Court 5", isPremium: 0, status: "Available" },
      { id: "C6", name: "Court 6", isPremium: 0, status: "Available" },
    ];
  }
}
