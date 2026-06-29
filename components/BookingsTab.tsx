"use client";

import React, { useState, useEffect } from "react";
import { useSigma, Booking } from "../app/context/SigmaContext";

interface BookingsTabProps {
  isNewBookingModalOpen: boolean;
  setIsNewBookingModalOpen: (open: boolean) => void;
}

export default function BookingsTab({
  isNewBookingModalOpen,
  setIsNewBookingModalOpen,
}: BookingsTabProps) {
  const { bookings, addBooking, cancelBooking, user, profile } = useSigma();

  // Quick Book Form State
  const [playerName, setPlayerName] = useState("");
  const [courtId, setCourtId] = useState("C1");
  const [duration, setDuration] = useState("1.5 Hours");
  const [startTime, setStartTime] = useState("16:00");
  const [sessionType, setSessionType] = useState("Practice Session");

  // Lock playerName state to logged-in user profile name if role is not admin
  useEffect(() => {
    if (user && user.role !== "admin") {
      setPlayerName(profile.name);
    }
  }, [user, profile.name]);

  // Selection state for viewing booking details
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // Time grid parameters
  const HOUR_WIDTH = 140; // Pixels per hour
  const startHour = 14; // Grid starts at 14:00
  const timeSlots = ["14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"];
  const courts = [
    { id: "C1", name: "Court 1", isPremium: true },
    { id: "C2", name: "Court 2", isPremium: false },
    { id: "C3", name: "Court 3", isPremium: false },
    { id: "C4", name: "Court 4", isPremium: true },
    { id: "C5", name: "Court 5", isPremium: false },
    { id: "C6", name: "Court 6", isPremium: false },
  ];

  // Map startTime to pixel offset
  const getLeftOffset = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(":").map(Number);
    const decimalHours = hours + minutes / 60;
    const diff = decimalHours - startHour;
    return diff * HOUR_WIDTH;
  };

  // Map duration to pixel width
  const getWidth = (durationStr: string) => {
    if (durationStr.includes("3 Hours") || durationStr.includes("180 mins")) return 3 * HOUR_WIDTH;
    if (durationStr.includes("2 Hours") || durationStr.includes("120 mins")) return 2 * HOUR_WIDTH;
    if (durationStr.includes("1.5 Hours") || durationStr.includes("90 mins")) return 1.5 * HOUR_WIDTH;
    return 1 * HOUR_WIDTH; // Default to 1 hour
  };

  // Check if a booking covers 16:00 (the current slot)
  const isOccupiedAt16 = (booking: Booking) => {
    const [startH, startM] = booking.startTime.split(":").map(Number);
    const startDecimal = startH + startM / 60;
    let durationHours = 1;
    if (booking.duration.includes("3 Hours")) durationHours = 3;
    else if (booking.duration.includes("2 Hours")) durationHours = 2;
    else if (booking.duration.includes("1.5 Hours")) durationHours = 1.5;

    const endDecimal = startDecimal + durationHours;
    return startDecimal <= 16 && endDecimal > 16;
  };

  // Calculate stats
  const occupiedCourtsCount = new Set(
    bookings.filter(isOccupiedAt16).map((b) => b.courtId)
  ).size;
  const availableCourtsCount = Math.max(0, courts.length - occupiedCourtsCount);

  // Submit Handler for Forms
  const handleQuickBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addBooking(playerName, courtId, startTime, duration, sessionType);
    setPlayerName("");
    setSessionType("Practice Session");
  };

  const handleModalBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addBooking(playerName, courtId, startTime, duration, sessionType);
    setPlayerName("");
    setSessionType("Practice Session");
    setIsNewBookingModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up flex-1 min-w-0">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-bold text-2xl text-brand-text md:text-3xl">Court Bookings</h2>
          <p className="text-sm text-brand-muted mt-1">Track and organize badminton sessions in real-time.</p>
        </div>
        <div className="flex items-center gap-2 bg-brand-surface border border-brand-primary p-1.5 rounded-xl self-stretch sm:self-auto justify-between sm:justify-start">
          <button className="p-1.5 hover:text-brand-secondary transition-colors text-brand-text">
            <span className="material-symbols-outlined text-md">chevron_left</span>
          </button>
          <div className="flex items-center gap-2 px-3 text-sm font-semibold text-brand-text">
            <span className="material-symbols-outlined text-sm text-brand-secondary">calendar_today</span>
            Today, Oct 26
          </div>
          <button className="p-1.5 hover:text-brand-secondary transition-colors text-brand-text">
            <span className="material-symbols-outlined text-md">chevron_right</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Timeline + Right Stats/Quick Book */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left Column: Timeline Schedule */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          <div className="card-surface rounded-2xl overflow-hidden flex flex-col">
            {/* Timeline Header (Sticky) */}
            <div className="flex border-b border-brand-primary bg-brand-surface sticky top-0 z-20">
              <div className="w-24 shrink-0 border-r border-brand-primary p-3 flex items-center justify-center bg-brand-surface">
                <span className="text-xs font-bold text-brand-secondary uppercase tracking-wider">Courts</span>
              </div>
              <div className="flex-1 flex overflow-x-auto timeline-scroll select-none">
                {timeSlots.map((time, idx) => (
                  <div
                    key={time}
                    style={{ width: HOUR_WIDTH }}
                    className={`shrink-0 p-3 text-center border-r border-brand-primary/30 text-xs font-semibold ${
                      time.startsWith("16")
                        ? "text-brand-secondary bg-brand-primary/20 border-x border-brand-secondary/35"
                        : "text-brand-muted"
                    }`}
                  >
                    {time} {time.startsWith("16") ? "(Now)" : ""}
                  </div>
                ))}
              </div>
            </div>

            {/* Court Rows */}
            <div className="flex-1 flex flex-col bg-brand-floor divide-y divide-brand-primary/40">
              {courts.map((court) => {
                const courtBookings = bookings.filter((b) => b.courtId === court.id);

                return (
                  <div key={court.id} className="flex hover:bg-brand-surface/20 transition-colors group h-20 relative">
                    {/* Court Header Title */}
                    <div className="w-24 shrink-0 border-r border-brand-primary p-3 flex flex-col items-center justify-center bg-brand-surface z-10 select-none">
                      <span className="text-xl font-extrabold text-brand-text leading-none">{court.id}</span>
                      {court.isPremium && (
                        <span className="text-[8px] font-bold text-brand-secondary bg-brand-secondary/15 px-1.5 py-0.5 rounded-full mt-1.5 uppercase tracking-wide">
                          Premium
                        </span>
                      )}
                    </div>

                    {/* Timeline row track */}
                    <div className="flex-1 flex overflow-x-auto timeline-scroll relative">
                      {/* Vertical Grid lines */}
                      <div className="absolute inset-0 flex pointer-events-none select-none">
                        {timeSlots.map((time) => (
                          <div
                            key={time}
                            style={{ width: HOUR_WIDTH }}
                            className={`shrink-0 h-full border-r border-brand-primary/10 ${
                              time.startsWith("16") ? "bg-brand-primary/5" : ""
                            }`}
                          ></div>
                        ))}
                      </div>

                      {/* Render absolute booking blocks */}
                      {courtBookings.map((booking) => {
                        const left = getLeftOffset(booking.startTime);
                        const width = getWidth(booking.duration);

                        return (
                          <button
                            key={booking.id}
                            onClick={() => setSelectedBooking(booking)}
                            style={{ left, width }}
                            className="absolute top-2 bottom-2 bg-brand-surface border border-brand-primary hover:border-brand-secondary/60 hover:bg-brand-surface-container rounded-xl p-2 flex flex-col justify-center overflow-hidden transition-all text-left shadow-md glow-secondary/10 group/item active:scale-98"
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-brand-secondary glow-secondary"></span>
                              <span className="text-xs font-bold text-brand-text truncate">
                                {booking.playerName}
                              </span>
                            </div>
                            <span className="text-[10px] text-brand-secondary/80 font-medium mt-1 truncate">
                              {booking.startTime} - {booking.type}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <p className="text-xs text-brand-muted italic">* Click on any booking block to manage or cancel the reservation.</p>
        </div>

        {/* Right Column: Stats & Quick Book */}
        <div className="w-full lg:w-80 shrink-0 flex flex-col gap-6">
          {/* Quick Stats Bento */}
          <div className="grid grid-cols-2 gap-4">
            <div className="card-surface p-4 rounded-2xl flex flex-col items-center justify-center text-center border border-brand-primary relative overflow-hidden group">
              <div className="absolute inset-0 bg-brand-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="text-3xl font-extrabold text-brand-secondary">{availableCourtsCount}</span>
              <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider mt-1">Available</span>
            </div>
            <div className="card-surface p-4 rounded-2xl flex flex-col items-center justify-center text-center border border-brand-primary relative overflow-hidden group">
              <div className="absolute inset-0 bg-brand-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="text-3xl font-extrabold text-brand-accent">{occupiedCourtsCount}</span>
              <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider mt-1">Occupied</span>
            </div>
          </div>

          {/* Quick Book Form Panel */}
          <div className="card-surface rounded-2xl p-5 border border-brand-primary relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand-primary/25 rounded-full blur-3xl pointer-events-none"></div>
            <h3 className="text-base font-bold text-brand-text mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-brand-secondary">bolt</span>
              Quick Book Court
            </h3>
            <form onSubmit={handleQuickBookSubmit} className="flex flex-col gap-3">
              <div>
                <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Player Name</label>
                <input
                  type="text"
                  required
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  disabled={user?.role !== "admin"}
                  placeholder={user?.role !== "admin" ? profile.name : "e.g. Alex Mercer"}
                  title={user?.role !== "admin" ? "Player name is locked to your profile name" : ""}
                  className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text placeholder:text-brand-muted focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Court</label>
                  <select
                    value={courtId}
                    onChange={(e) => setCourtId(e.target.value)}
                    className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                  >
                    {courts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.id} {c.isPremium ? "(Prem)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Duration</label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                  >
                    <option value="1 Hour">1 Hour</option>
                    <option value="1.5 Hours">1.5 Hours</option>
                    <option value="2 Hours">2 Hours</option>
                    <option value="3 Hours">3 Hours</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Start Time</label>
                  <select
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                  >
                    <option value="14:00">14:00</option>
                    <option value="14:30">14:30</option>
                    <option value="15:00">15:00</option>
                    <option value="15:30">15:30</option>
                    <option value="16:00">16:00</option>
                    <option value="16:30">16:30</option>
                    <option value="17:00">17:00</option>
                    <option value="17:30">17:30</option>
                    <option value="18:00">18:00</option>
                    <option value="18:30">18:30</option>
                    <option value="19:00">19:00</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Activity Type</label>
                  <select
                    value={sessionType}
                    onChange={(e) => setSessionType(e.target.value)}
                    className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                  >
                    <option value="Practice Session">Practice Session</option>
                    <option value="Doubles Match">Doubles Match</option>
                    <option value="Singles Match">Singles Match</option>
                    <option value="Coaching Lesson">Coaching Lesson</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 bg-brand-secondary text-[#00210c] hover:bg-brand-secondary/90 transition-all font-bold text-sm py-2 px-4 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 duration-150 shadow-md shadow-brand-secondary/15"
              >
                <span className="material-symbols-outlined text-sm font-bold">check_circle</span>
                Confirm Booking
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Booking Details / Cancellation Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="card-surface rounded-2xl max-w-sm w-full p-6 border border-brand-primary shadow-2xl relative">
            <h3 className="text-lg font-bold text-brand-text mb-2">Booking Details</h3>
            <p className="text-xs text-brand-muted mb-4">Manage this court reservation slot.</p>

            <div className="flex flex-col gap-3 bg-brand-floor p-4 rounded-xl border border-brand-primary mb-6">
              <div className="flex justify-between">
                <span className="text-xs text-brand-muted font-semibold uppercase">Player</span>
                <span className="text-xs font-bold text-brand-text">{selectedBooking.playerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-brand-muted font-semibold uppercase">Court</span>
                <span className="text-xs font-bold text-brand-text">{selectedBooking.courtName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-brand-muted font-semibold uppercase">Start Time</span>
                <span className="text-xs font-bold text-brand-text">{selectedBooking.startTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-brand-muted font-semibold uppercase">Duration</span>
                <span className="text-xs font-bold text-brand-text">{selectedBooking.duration}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-brand-muted font-semibold uppercase">Session Type</span>
                <span className="text-xs font-bold text-brand-text">{selectedBooking.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-brand-muted font-semibold uppercase">Status</span>
                <span className="inline-flex items-center gap-1 text-[10px] bg-brand-secondary/20 text-brand-secondary font-bold px-2 py-0.5 rounded-full border border-brand-secondary/30">
                  {selectedBooking.status}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              {user?.role === "admin" || selectedBooking.playerName.toLowerCase() === profile.name.toLowerCase() ? (
                <button
                  onClick={() => {
                    cancelBooking(selectedBooking.id);
                    setSelectedBooking(null);
                  }}
                  className="flex-1 bg-brand-accent/20 border border-brand-accent/40 text-brand-accent hover:bg-brand-accent/30 transition-all font-bold text-xs py-2.5 px-4 rounded-xl text-center active:scale-95 duration-150 animate-fade-in"
                >
                  Cancel Booking
                </button>
              ) : (
                <div 
                  className="flex-1 bg-brand-floor border border-brand-primary/65 text-brand-muted/70 text-center text-[10px] font-bold py-2.5 px-4 rounded-xl flex items-center justify-center select-none cursor-not-allowed"
                  title="Only admins or the booking owner can cancel this reservation"
                >
                  <span className="material-symbols-outlined text-[14px] mr-1">lock</span>
                  Locked
                </div>
              )}
              <button
                onClick={() => setSelectedBooking(null)}
                className="flex-1 bg-brand-floor border border-brand-primary text-brand-text hover:bg-brand-surface transition-all font-bold text-xs py-2.5 px-4 rounded-xl text-center active:scale-95 duration-150"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main New Booking Modal */}
      {isNewBookingModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="card-surface rounded-2xl max-w-md w-full p-6 border border-brand-primary shadow-2xl relative">
            <button
              onClick={() => setIsNewBookingModalOpen(false)}
              className="absolute top-4 right-4 text-brand-muted hover:text-brand-text p-1 transition-colors"
            >
              <span className="material-symbols-outlined text-md">close</span>
            </button>
            
            <h3 className="text-lg font-bold text-brand-text mb-1">Create New Booking</h3>
            <p className="text-xs text-brand-muted mb-4">Book a premium badminton court session below.</p>

            <form onSubmit={handleModalBookSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Player Name</label>
                <input
                  type="text"
                  required
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  disabled={user?.role !== "admin"}
                  placeholder={user?.role !== "admin" ? profile.name : "Player or team name"}
                  title={user?.role !== "admin" ? "Player name is locked to your profile name" : ""}
                  className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text placeholder:text-brand-muted focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Court</label>
                  <select
                    value={courtId}
                    onChange={(e) => setCourtId(e.target.value)}
                    className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                  >
                    {courts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.isPremium ? "(Premium)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Duration</label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                  >
                    <option value="1 Hour">1 Hour (60 mins)</option>
                    <option value="1.5 Hours">1.5 Hours (90 mins)</option>
                    <option value="2 Hours">2 Hours (120 mins)</option>
                    <option value="3 Hours">3 Hours (180 mins)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Start Time</label>
                  <select
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                  >
                    <option value="14:00">14:00</option>
                    <option value="14:30">14:30</option>
                    <option value="15:00">15:00</option>
                    <option value="15:30">15:30</option>
                    <option value="16:00">16:00</option>
                    <option value="16:30">16:30</option>
                    <option value="17:00">17:00</option>
                    <option value="17:30">17:30</option>
                    <option value="18:00">18:00</option>
                    <option value="18:30">18:30</option>
                    <option value="19:00">19:00</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Session Type</label>
                  <select
                    value={sessionType}
                    onChange={(e) => setSessionType(e.target.value)}
                    className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                  >
                    <option value="Practice Session">Practice Session</option>
                    <option value="Doubles Match">Doubles Match</option>
                    <option value="Singles Match">Singles Match</option>
                    <option value="Coaching Lesson">Coaching Lesson</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setIsNewBookingModalOpen(false)}
                  className="flex-1 bg-brand-floor border border-brand-primary text-brand-text hover:bg-brand-surface transition-all font-bold text-sm py-2.5 px-4 rounded-xl text-center active:scale-95 duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-brand-secondary text-[#00210c] hover:bg-brand-secondary/90 transition-all font-bold text-sm py-2.5 px-4 rounded-xl text-center active:scale-95 duration-150 shadow-md shadow-brand-secondary/15"
                >
                  Book Court
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
