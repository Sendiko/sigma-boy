import { BaseSeeder } from "./BaseSeeder";

export type BookingSeed = {
  id: string;
  playerName: string;
  courtId: string;
  courtName: string;
  startTime: string;
  duration: string;
  type: string;
  status: string;
  bookingDate: string;
};

export class BookingSeeder extends BaseSeeder<BookingSeed> {
  seed(): BookingSeed[] {
    return [
      {
        id: "b-1",
        playerName: "Team Alpha",
        courtId: "C1",
        courtName: "Court 1 (Premium)",
        startTime: "14:00",
        duration: "2 Hours",
        type: "Team Training",
        status: "Confirmed",
        bookingDate: "",
      },
      {
        id: "b-2",
        playerName: "Local Tourney",
        courtId: "C2",
        courtName: "Court 2",
        startTime: "15:00",
        duration: "3 Hours",
        type: "Tournament Match",
        status: "Confirmed",
        bookingDate: "",
      },
      {
        id: "b-3",
        playerName: "Alex Mercer",
        courtId: "C4",
        courtName: "Court 4 (Premium)",
        startTime: "18:00",
        duration: "1.5 Hours",
        type: "Doubles Practice",
        status: "Confirmed",
        bookingDate: "",
      },
    ];
  }
}
