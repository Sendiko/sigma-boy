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
  const { bookings, addBooking, cancelBooking, user, profile, courts } = useSigma();

  // Quick Book Form State
  const [playerName, setPlayerName] = useState("");
  const [courtId, setCourtId] = useState("");

  useEffect(() => {
    if (courts.length > 0 && !courtId) {
      setCourtId(courts[0].id);
    }
  }, [courts, courtId]);
  const [duration, setDuration] = useState("1.5 Hours");
  const [startTime, setStartTime] = useState("08:00");
  const [sessionType, setSessionType] = useState("Practice Session");

  // Date slider state and helpers
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const dateStr = selectedDate.toISOString().split("T")[0]; // YYYY-MM-DD
  const dailyBookings = bookings.filter((b) => {
    const bDate = b.bookingDate || new Date().toISOString().split("T")[0];
    return bDate === dateStr;
  });

  const formatSelectedDate = (date: Date) => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    const isSameDay = (d1: Date, d2: Date) =>
      d1.getDate() === d2.getDate() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getFullYear() === d2.getFullYear();

    const dateOptions: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
    const dateFormatted = date.toLocaleDateString("en-US", dateOptions);

    if (isSameDay(date, today)) {
      return `Today, ${dateFormatted}`;
    } else if (isSameDay(date, yesterday)) {
      return `Yesterday, ${dateFormatted}`;
    } else if (isSameDay(date, tomorrow)) {
      return `Tomorrow, ${dateFormatted}`;
    } else {
      const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
      return `${dayName}, ${dateFormatted}`;
    }
  };

  const handlePrevDay = () => {
    setSelectedDate((prev) => {
      const nextDate = new Date(prev);
      nextDate.setDate(prev.getDate() - 1);
      return nextDate;
    });
  };

  const handleNextDay = () => {
    setSelectedDate((prev) => {
      const nextDate = new Date(prev);
      nextDate.setDate(prev.getDate() + 1);
      return nextDate;
    });
  };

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
  const startHour = 6; // Grid starts at 06:00
  const timeSlots = Array.from({ length: 19 }, (_, i) => {
    const h = 6 + i;
    return h < 10 ? `0${h}:00` : `${h}:00`;
  });

  // Generate dropdown options from 06:00 to 24:00 in 30-min intervals
  const startTimeOptions = (() => {
    const options = [];
    for (let h = 6; h <= 23; h++) {
      const hrStr = h < 10 ? `0${h}` : `${h}`;
      options.push(`${hrStr}:00`);
      options.push(`${hrStr}:30`);
    }
    options.push("24:00");
    return options;
  })();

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

  // Check if a booking covers the current hour (defaulting to 10:00 if outside 6-24)
  const isOccupiedCurrentHour = (booking: Booking) => {
    const currentH = new Date().getHours();
    const checkHour = currentH >= 6 && currentH <= 24 ? currentH : 10;

    const [startH, startM] = booking.startTime.split(":").map(Number);
    const startDecimal = startH + startM / 60;
    let durationHours = 1;
    if (booking.duration.includes("3 Hours")) durationHours = 3;
    else if (booking.duration.includes("2 Hours")) durationHours = 2;
    else if (booking.duration.includes("1.5 Hours")) durationHours = 1.5;

    const endDecimal = startDecimal + durationHours;
    return startDecimal <= checkHour && endDecimal > checkHour;
  };

  // Calculate stats using dailyBookings
  const occupiedCourtsCount = new Set(
    dailyBookings.filter(isOccupiedCurrentHour).map((b) => b.courtId)
  ).size;
  const availableCourtsCount = Math.max(0, courts.length - occupiedCourtsCount);

  // Submit Handler for Forms
  const handleQuickBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addBooking(playerName, courtId, startTime, duration, sessionType, dateStr);
    setPlayerName("");
    setSessionType("Practice Session");
  };

  const handleModalBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addBooking(playerName, courtId, startTime, duration, sessionType, dateStr);
    setPlayerName("");
    setSessionType("Practice Session");
    setIsNewBookingModalOpen(false);
  };

  if (courts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-brand-muted border border-brand-primary rounded-2xl bg-brand-surface/40 min-h-[300px] animate-fade-in">
        <span className="material-symbols-outlined text-4xl text-brand-secondary animate-pulse">sports_tennis</span>
        <p className="mt-2 text-sm font-semibold">No active courts registered. Please contact an administrator.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 animate-slide-up flex-1 min-w-0">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-bold text-2xl text-brand-text md:text-3xl">Court Bookings</h2>
          <p className="text-sm text-brand-muted mt-1">Track and organize badminton sessions in real-time.</p>
        </div>
        <div className="flex items-center gap-2 bg-brand-surface border border-brand-primary p-1.5 rounded-xl self-stretch sm:self-auto justify-between sm:justify-start">
          <button 
            type="button"
            onClick={handlePrevDay}
            className="p-1.5 hover:text-brand-secondary transition-colors text-brand-text cursor-pointer"
          >
            <span className="material-symbols-outlined text-md">chevron_left</span>
          </button>
          <div className="flex items-center gap-2 px-3 text-sm font-semibold text-brand-text select-none">
            <span className="material-symbols-outlined text-sm text-brand-secondary">calendar_today</span>
            {formatSelectedDate(selectedDate)}
          </div>
          <button 
            type="button"
            onClick={handleNextDay}
            className="p-1.5 hover:text-brand-secondary transition-colors text-brand-text cursor-pointer"
          >
            <span className="material-symbols-outlined text-md">chevron_right</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Timeline + Right Stats/Quick Book */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left Column: Timeline Schedule */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          <div className="card-surface rounded-2xl overflow-hidden flex flex-col border border-brand-primary">
            <div className="flex overflow-x-auto timeline-scroll">
              {/* Left Column (Sticky Court Titles) */}
              <div className="w-24 shrink-0 bg-brand-surface sticky left-0 z-20 border-r border-brand-primary select-none flex flex-col divide-y divide-brand-primary/40">
                {/* Courts Header */}
                <div className="h-12 flex items-center justify-center text-xs font-bold text-brand-secondary uppercase tracking-wider">
                  Courts
                </div>
                {/* Court list */}
                {courts.map((court) => (
                  <div key={court.id} className="h-20 p-3 flex flex-col items-center justify-center bg-brand-surface relative">
                    <span className="text-xl font-extrabold text-brand-text leading-none flex items-center gap-1.5">
                      {court.id}
                      {court.status !== "Available" && (
                        <span className={`w-2 h-2 rounded-full ${court.status === "Maintenance" ? "bg-yellow-400 animate-pulse" : "bg-brand-accent animate-pulse"}`} title={court.status}></span>
                      )}
                    </span>
                    {court.isPremium && (
                      <span className="text-[8px] font-bold text-brand-secondary bg-brand-secondary/15 px-1.5 py-0.5 rounded-full mt-1.5 uppercase tracking-wide">
                        Premium
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Scrollable Timeline Grid */}
              <div className="flex-1 flex flex-col divide-y divide-brand-primary/40 min-w-max">
                {/* Time Slots Header */}
                <div className="flex bg-brand-surface h-12 divide-x divide-brand-primary/30">
                  {timeSlots.map((time) => {
                    const currentH = new Date().getHours();
                    const isNow = time.startsWith(currentH < 10 ? `0${currentH}` : `${currentH}`);
                    return (
                      <div
                        key={time}
                        style={{ width: HOUR_WIDTH }}
                        className={`shrink-0 h-full flex items-center justify-center text-xs font-semibold ${
                          isNow
                            ? "text-brand-secondary bg-brand-primary/20 font-bold"
                            : "text-brand-muted"
                        }`}
                      >
                        {time} {isNow ? "(Now)" : ""}
                      </div>
                    );
                  })}
                </div>

                {/* Court Grid Rows */}
                <div className="flex-1 flex flex-col divide-y divide-brand-primary/40 bg-brand-floor">
                  {courts.map((court) => {
                    const courtBookings = dailyBookings.filter((b) => b.courtId === court.id);

                    return (
                      <div key={court.id} className="h-20 relative group hover:bg-brand-surface/20 transition-colors">
                        {court.status !== "Available" && (
                          <div className="absolute inset-0 bg-brand-floor/70 backdrop-blur-[0.5px] z-10 flex items-center justify-center pointer-events-auto select-none">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-yellow-400 bg-yellow-950/60 border border-yellow-500/20 px-3 py-1 rounded-xl uppercase tracking-wider animate-pulse">
                              <span className="material-symbols-outlined text-[14px]">engineering</span>
                              {court.status}
                            </div>
                          </div>
                        )}
                        {/* Vertical Grid lines */}
                        <div className="absolute inset-0 flex pointer-events-none select-none divide-x divide-brand-primary/10">
                          {timeSlots.map((time) => {
                            const currentH = new Date().getHours();
                            const isNow = time.startsWith(currentH < 10 ? `0${currentH}` : `${currentH}`);
                            return (
                              <div
                                key={time}
                                style={{ width: HOUR_WIDTH }}
                                className={`shrink-0 h-full ${isNow ? "bg-brand-primary/5" : ""}`}
                              ></div>
                            );
                          })}
                        </div>

                        {/* Render booking blocks */}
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
                                <span className="w-2.5 h-2.5 rounded-full bg-brand-secondary shrink-0"></span>
                                <p className="text-xs font-bold text-brand-text truncate leading-none">
                                  {booking.playerName}
                                </p>
                              </div>
                              <span className="text-[10px] text-brand-muted font-semibold mt-1 truncate">
                                {booking.startTime} - {booking.type}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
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
                    {courts.filter((c) => c.status === "Available").map((c) => (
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
                    {startTimeOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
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
                    {courts.filter((c) => c.status === "Available").map((c) => (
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
                    {startTimeOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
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
