"use client";

import React, { useState } from "react";
import { useSigma } from "../app/context/SigmaContext";

export default function ProfileTab() {
  const { profile, bookings, activities, updateProfile } = useSigma();

  // Edit profile form state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const [editBio, setEditBio] = useState(profile.bio);
  const [editMembership, setEditMembership] = useState(profile.membership);

  // Settings states
  const [notifications, setNotifications] = useState(true);
  const [publicProfile, setPublicProfile] = useState(true);
  const [autoRenew, setAutoRenew] = useState(false);

  // Share tooltip state
  const [showShareTooltip, setShowShareTooltip] = useState(false);

  // Save changes handler
  const handleEditProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: editName,
      bio: editBio,
      membership: editMembership,
    });
    setIsEditOpen(false);
  };

  // Filter bookings to show those booked by this profile name
  const personalBookings = bookings.filter((b) =>
    b.playerName.toLowerCase().includes(profile.name.toLowerCase())
  );

  const handleShareClick = () => {
    navigator.clipboard.writeText(window.location.href);
    setShowShareTooltip(true);
    setTimeout(() => setShowShareTooltip(false), 2000);
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up flex-1 min-w-0">
      {/* Page Header */}
      <div>
        <h2 className="font-bold text-2xl text-brand-text md:text-3xl">User Profile</h2>
        <p className="text-sm text-brand-muted mt-1">Manage player info, stats, and settings.</p>
      </div>

      {/* Profile Header Bento */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Main ID Card */}
        <div className="card-surface rounded-2xl p-5 md:col-span-8 flex flex-col sm:flex-row items-center sm:items-start gap-5 relative overflow-hidden group">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-brand-primary/20 rounded-full blur-3xl pointer-events-none"></div>

          {/* Avatar Wrapper */}
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-brand-primary shrink-0 overflow-hidden shadow-lg select-none">
            <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 ring-inset ring-2 ring-brand-secondary/30 rounded-full"></div>
          </div>

          {/* Details */}
          <div className="flex-1 flex flex-col text-center sm:text-left z-10">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2 justify-center sm:justify-start">
              <h3 className="text-xl font-extrabold text-brand-text m-0">{profile.name}</h3>
              <span className="inline-flex items-center justify-center bg-brand-secondary/10 border border-brand-secondary/30 text-brand-secondary font-bold text-[9px] px-3 py-0.5 rounded-full uppercase tracking-wider glow-secondary/15 w-max mx-auto sm:mx-0">
                {profile.membership}
              </span>
            </div>
            <p className="text-sm text-brand-muted mb-4 max-w-md">{profile.bio}</p>
            <div className="flex flex-wrap gap-2 justify-center sm:justify-start mt-auto">
              <button
                onClick={() => {
                  setEditName(profile.name);
                  setEditBio(profile.bio);
                  setEditMembership(profile.membership);
                  setIsEditOpen(true);
                }}
                className="bg-brand-secondary text-[#00210c] hover:bg-brand-secondary/90 transition-all font-bold text-xs px-5 py-2 rounded-xl active:scale-95 duration-150 flex items-center gap-1.5 shadow-md shadow-brand-secondary/15"
              >
                <span className="material-symbols-outlined text-sm font-bold">edit</span>
                Edit Profile
              </button>
              <div className="relative">
                <button
                  onClick={handleShareClick}
                  className="bg-transparent border border-brand-primary text-brand-text hover:border-brand-secondary hover:text-brand-secondary transition-all font-bold text-xs px-5 py-2 rounded-xl active:scale-95 duration-150 flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-sm">share</span>
                  Share
                </button>
                {showShareTooltip && (
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 text-[10px] bg-brand-secondary text-[#00210c] font-bold rounded-lg shadow-md animate-fade-in whitespace-nowrap">
                    Link Copied!
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats Block */}
        <div className="flex flex-col sm:flex-row md:flex-col gap-4 md:col-span-4">
          <div className="card-surface rounded-2xl p-4 flex-1 flex items-center justify-between border border-brand-primary relative overflow-hidden group">
            <div>
              <p className="text-[10px] font-bold text-brand-muted uppercase tracking-wider mb-1 select-none">Matches Played</p>
              <p className="text-3xl font-extrabold text-brand-text m-0 leading-none">{profile.matchesPlayed}</p>
            </div>
            <div className="h-12 w-12 rounded-full bg-brand-primary/50 flex items-center justify-center text-brand-secondary shrink-0">
              <span className="material-symbols-outlined text-3xl">sports_score</span>
            </div>
          </div>

          <div className="card-surface rounded-2xl p-4 flex-1 flex items-center justify-between border border-brand-primary relative overflow-hidden group">
            <div>
              <p className="text-[10px] font-bold text-brand-muted uppercase tracking-wider mb-1 select-none">Win Rate</p>
              <p className="text-3xl font-extrabold text-brand-secondary m-0 leading-none">
                {profile.winRate}<span className="text-lg text-brand-muted ml-0.5">%</span>
              </p>
            </div>
            <div className="h-12 w-12 rounded-full bg-brand-secondary/15 border border-brand-secondary/30 flex items-center justify-center text-brand-secondary shrink-0 glow-secondary/10">
              <span className="material-symbols-outlined text-3xl">trending_up</span>
            </div>
          </div>
        </div>
      </section>

      {/* Two Column Layout below bento header */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Bookings & Activity */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Upcoming Bookings */}
          <section className="flex flex-col gap-3">
            <h4 className="text-base font-bold text-brand-text flex items-center gap-2 m-0 select-none">
              <span className="material-symbols-outlined text-brand-secondary">calendar_month</span>
              Your Schedule
            </h4>
            <div className="flex flex-col gap-3">
              {personalBookings.length === 0 ? (
                <div className="card-surface p-6 rounded-2xl text-center text-xs text-brand-muted border border-dashed border-brand-primary">
                  You have no active bookings booked under "{profile.name}".
                </div>
              ) : (
                personalBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="card-surface rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-l-4 border-l-brand-secondary hover:bg-brand-primary/5 transition-colors border border-brand-primary"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h5 className="font-bold text-sm text-brand-text m-0">{booking.courtName}</h5>
                        <span className="text-[9px] font-bold bg-brand-primary text-brand-secondary px-2 py-0.5 rounded border border-brand-secondary/25 uppercase">
                          {booking.status}
                        </span>
                      </div>
                      <p className="text-xs text-brand-muted mt-1.5 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[14px]">schedule</span>
                        {booking.startTime} ({booking.duration}) • {booking.type}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Activity Feed */}
          <section className="flex flex-col gap-3">
            <h4 className="text-base font-bold text-brand-text flex items-center gap-2 m-0 select-none">
              <span className="material-symbols-outlined text-brand-secondary">history</span>
              Recent Log Actions
            </h4>
            <div className="card-surface rounded-2xl overflow-hidden border border-brand-primary divide-y divide-brand-primary/40">
              {activities.slice(0, 5).map((activity) => (
                <div key={activity.id} className="p-4 flex gap-3 hover:bg-brand-primary/5 transition-colors items-start">
                  <div className="h-9 w-9 rounded-full bg-brand-primary flex items-center justify-center shrink-0 mt-0.5 text-brand-secondary border border-brand-primary/50">
                    <span className="material-symbols-outlined text-[18px]">{activity.icon}</span>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-brand-text leading-relaxed">{activity.description}</p>
                    <p className="text-[10px] text-brand-muted mt-1 font-semibold">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Skills & Settings */}
        <div className="flex flex-col gap-6">
          {/* Visual Performance Skill Meters */}
          <section className="card-surface rounded-2xl p-5 border border-brand-primary flex flex-col gap-4">
            <h4 className="text-sm font-bold text-brand-text flex items-center gap-2 m-0 border-b border-brand-primary pb-3 select-none">
              <span className="material-symbols-outlined text-brand-secondary font-bold">query_stats</span>
              Performance Ratings
            </h4>
            <div className="flex flex-col gap-3">
              {/* Speed */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-brand-text">Speed</span>
                  <span className="text-brand-secondary">{profile.skills.speed}%</span>
                </div>
                <div className="w-full bg-brand-floor h-2 rounded-full overflow-hidden border border-brand-primary/60">
                  <div
                    style={{ width: `${profile.skills.speed}%` }}
                    className="bg-brand-secondary h-full rounded-full glow-secondary/40"
                  ></div>
                </div>
              </div>

              {/* Stamina */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-brand-text">Stamina</span>
                  <span className="text-brand-secondary">{profile.skills.stamina}%</span>
                </div>
                <div className="w-full bg-brand-floor h-2 rounded-full overflow-hidden border border-brand-primary/60">
                  <div
                    style={{ width: `${profile.skills.stamina}%` }}
                    className="bg-brand-secondary h-full rounded-full glow-secondary/40"
                  ></div>
                </div>
              </div>

              {/* Accuracy */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-brand-text">Shot Accuracy</span>
                  <span className="text-brand-secondary">{profile.skills.accuracy}%</span>
                </div>
                <div className="w-full bg-brand-floor h-2 rounded-full overflow-hidden border border-brand-primary/60">
                  <div
                    style={{ width: `${profile.skills.accuracy}%` }}
                    className="bg-brand-secondary h-full rounded-full glow-secondary/40"
                  ></div>
                </div>
              </div>

              {/* Agility */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-brand-text">Agility</span>
                  <span className="text-brand-secondary">{profile.skills.agility}%</span>
                </div>
                <div className="w-full bg-brand-floor h-2 rounded-full overflow-hidden border border-brand-primary/60">
                  <div
                    style={{ width: `${profile.skills.agility}%` }}
                    className="bg-brand-secondary h-full rounded-full glow-secondary/40"
                  ></div>
                </div>
              </div>
            </div>
          </section>

          {/* Quick Settings Toggles */}
          <section className="card-surface rounded-2xl p-5 border border-brand-primary flex flex-col gap-4">
            <h4 className="text-sm font-bold text-brand-text flex items-center gap-2 m-0 border-b border-brand-primary pb-3 select-none">
              <span className="material-symbols-outlined text-brand-secondary">tune</span>
              Quick Settings
            </h4>
            <div className="flex flex-col gap-3.5">
              {/* Notifications Toggle */}
              <label className="flex items-center justify-between cursor-pointer group">
                <div>
                  <p className="text-xs font-bold text-brand-text group-hover:text-brand-secondary transition-colors">Push Notifications</p>
                  <p className="text-[10px] text-brand-muted mt-0.5">Receive booking alerts</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications}
                  onChange={(e) => setNotifications(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-secondary focus:ring-brand-secondary bg-brand-floor border-brand-primary"
                />
              </label>

              {/* Profile Visibility */}
              <label className="flex items-center justify-between cursor-pointer group">
                <div>
                  <p className="text-xs font-bold text-brand-text group-hover:text-brand-secondary transition-colors">Public Profile</p>
                  <p className="text-[10px] text-brand-muted mt-0.5">Allow search listing</p>
                </div>
                <input
                  type="checkbox"
                  checked={publicProfile}
                  onChange={(e) => setPublicProfile(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-secondary focus:ring-brand-secondary bg-brand-floor border-brand-primary"
                />
              </label>

              {/* Auto Renew */}
              <label className="flex items-center justify-between cursor-pointer group">
                <div>
                  <p className="text-xs font-bold text-brand-text group-hover:text-brand-secondary transition-colors">Auto-Renew Membership</p>
                  <p className="text-[10px] text-brand-muted mt-0.5">Charge subscription</p>
                </div>
                <input
                  type="checkbox"
                  checked={autoRenew}
                  onChange={(e) => setAutoRenew(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-secondary focus:ring-brand-secondary bg-brand-floor border-brand-primary"
                />
              </label>
            </div>
          </section>
        </div>
      </div>

      {/* Edit Profile Modal Dialog */}
      {isEditOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="card-surface rounded-2xl max-w-sm w-full p-6 border border-brand-primary shadow-2xl relative">
            <button
              onClick={() => setIsEditOpen(false)}
              className="absolute top-4 right-4 text-brand-muted hover:text-brand-text p-1 transition-colors"
            >
              <span className="material-symbols-outlined text-md">close</span>
            </button>

            <h3 className="text-lg font-bold text-brand-text mb-1">Edit Profile Details</h3>
            <p className="text-xs text-brand-muted mb-4">Modify your player bio details.</p>

            <form onSubmit={handleEditProfileSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Player Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="e.g. Alex Mercer"
                  className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Membership Tier</label>
                <select
                  value={editMembership}
                  onChange={(e) => setEditMembership(e.target.value)}
                  className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                >
                  <option value="Pro Member">Pro Member</option>
                  <option value="Standard Member">Standard Member</option>
                  <option value="Premium Guest">Premium Guest</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Bio Tagline</label>
                <textarea
                  required
                  rows={3}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Enter a brief athletic description..."
                  className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all resize-none"
                />
              </div>

              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="flex-1 bg-brand-floor border border-brand-primary text-brand-text hover:bg-brand-surface transition-all font-bold text-sm py-2.5 px-4 rounded-xl text-center active:scale-95 duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-brand-secondary text-[#00210c] hover:bg-brand-secondary/90 transition-all font-bold text-sm py-2.5 px-4 rounded-xl text-center active:scale-95 duration-150 shadow-md shadow-brand-secondary/15"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
