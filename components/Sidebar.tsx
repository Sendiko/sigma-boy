"use client";

import React from "react";
import { useSigma } from "../app/context/SigmaContext";

interface SidebarProps {
  activeTab: "bookings" | "inventory" | "profile" | "courts";
  setActiveTab: (tab: "bookings" | "inventory" | "profile" | "courts") => void;
  onNewBookingClick: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  onNewBookingClick,
}: SidebarProps) {
  const { profile, user, logout } = useSigma();

  return (
    <aside className="hidden md:flex flex-col h-screen w-64 bg-brand-surface border-r border-brand-primary p-4 gap-4 shrink-0 sticky top-0">
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-2 py-3">
        {/* Shuttlecock SVG Logo */}
        <svg width="40" height="40" viewBox="0 0 200 200" className="bg-brand-floor rounded-full p-1 border border-brand-primary shrink-0" xmlns="http://www.w3.org/2000/svg">
          <path d="M100 160 C120 160, 130 150, 130 130 L70 130 C70 150, 80 160, 100 160 Z" fill="#EF4444" />
          <path d="M75 125 L50 40 C65 35, 85 45, 85 70 L85 125 Z" fill="#14532D" />
          <path d="M90 125 L90 30 C90 30, 110 30, 110 30 L110 125 Z" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
          <path d="M115 125 L150 40 C135 35, 115 45, 115 70 L115 125 Z" fill="#4ADE80" />
          <rect x="70" y="135" width="60" height="4" fill="#B91C1C" />
          <rect x="70" y="145" width="60" height="4" fill="#B91C1C" />
        </svg>
        <div>
          <h1 className="font-bold text-lg text-brand-secondary tracking-tight leading-none">Sigma Arena</h1>
          <p className="text-[10px] text-brand-muted uppercase tracking-wider mt-1 font-semibold">Premium Management</p>
        </div>
      </div>

      {/* New Booking CTA */}
      <button
        onClick={onNewBookingClick}
        className="w-full bg-brand-secondary text-[#00210c] hover:bg-brand-secondary/90 hover:shadow-lg hover:shadow-brand-secondary/20 transition-all font-bold text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 active:scale-95 duration-150"
      >
        <span className="material-symbols-outlined text-md font-bold">add</span>
        New Booking
      </button>

      {/* Navigation Links */}
      <nav className="flex-1 flex flex-col gap-1.5 mt-4">
        <button
          onClick={() => setActiveTab("bookings")}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all active:translate-x-1 duration-150 ${activeTab === "bookings"
              ? "bg-brand-primary text-brand-secondary shadow-md border border-brand-primary"
              : "text-brand-muted hover:bg-brand-primary/40 hover:text-brand-text"
            }`}
        >
          <span className={`material-symbols-outlined ${activeTab === "bookings" ? "filled" : ""}`}>
            sports_tennis
          </span>
          <span className="font-semibold text-sm">Court Bookings</span>
        </button>

        {user?.role === "admin" && (
          <button
            onClick={() => setActiveTab("inventory")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all active:translate-x-1 duration-150 ${activeTab === "inventory"
                ? "bg-brand-primary text-brand-secondary shadow-md border border-brand-primary"
                : "text-brand-muted hover:bg-brand-primary/40 hover:text-brand-text"
              }`}
          >
            <span className={`material-symbols-outlined ${activeTab === "inventory" ? "filled" : ""}`}>
              inventory_2
            </span>
            <span className="font-semibold text-sm">Inventory</span>
          </button>
        )}

        {user?.role === "admin" && (
          <button
            onClick={() => setActiveTab("courts")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all active:translate-x-1 duration-150 ${activeTab === "courts"
                ? "bg-brand-primary text-brand-secondary shadow-md border border-brand-primary"
                : "text-brand-muted hover:bg-brand-primary/40 hover:text-brand-text"
              }`}
          >
            <span className={`material-symbols-outlined ${activeTab === "courts" ? "filled" : ""}`}>
              grid_view
            </span>
            <span className="font-semibold text-sm">Manage Courts</span>
          </button>
        )}
      </nav>

      {/* User Snippet Footer */}
      <div className="mt-auto border-t border-brand-primary pt-4 px-2 flex items-center justify-between gap-2">
        <button
          onClick={() => setActiveTab("profile")}
          className="flex items-center gap-3 min-w-0 text-left group hover:opacity-90 transition-opacity"
        >
          <img
            src={profile.avatar}
            alt={profile.name}
            className="w-10 h-10 rounded-full object-cover border border-brand-primary group-hover:border-brand-secondary transition-colors shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-brand-text truncate leading-tight">{profile.name}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-xs text-brand-secondary font-medium truncate">{profile.membership}</span>
              <span className="text-[8px] font-bold uppercase bg-brand-primary/50 text-brand-secondary px-1.5 py-0.5 rounded border border-brand-secondary/25 tracking-wide shrink-0">
                {user?.role}
              </span>
            </div>
          </div>
        </button>

        <button
          onClick={logout}
          className="p-2 text-brand-muted hover:text-red-400 transition-colors rounded-xl hover:bg-brand-primary/30 active:scale-90 shrink-0"
          title="Sign Out"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
        </button>
      </div>
    </aside>
  );
}
