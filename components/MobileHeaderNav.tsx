"use client";

import React from "react";
import { useSigma } from "../app/context/SigmaContext";

interface MobileHeaderNavProps {
  activeTab: "bookings" | "inventory" | "profile" | "courts";
  setActiveTab: (tab: "bookings" | "inventory" | "profile" | "courts") => void;
  onNotificationsClick: () => void;
  onSettingsClick: () => void;
}

export function MobileHeader({
  setActiveTab,
  onNotificationsClick,
  onSettingsClick,
}: Omit<MobileHeaderNavProps, "activeTab">) {
  const { profile, logout } = useSigma();

  return (
    <header className="md:hidden flex justify-between items-center px-4 py-2 w-full bg-brand-surface border-b border-brand-primary sticky top-0 z-40 shadow-md shadow-black/10">
      {/* Brand & Logo */}
      <button 
        onClick={() => setActiveTab("bookings")}
        className="flex items-center gap-2"
      >
        <svg width="32" height="32" viewBox="0 0 200 200" className="bg-brand-floor rounded p-0.5 border border-brand-primary shrink-0" xmlns="http://www.w3.org/2000/svg">
          <path d="M100 160 C120 160, 130 150, 130 130 L70 130 C70 150, 80 160, 100 160 Z" fill="#EF4444" />
          <path d="M75 125 L50 40 C65 35, 85 45, 85 70 L85 125 Z" fill="#14532D" />
          <path d="M90 125 L90 30 C90 30, 110 30, 110 30 L110 125 Z" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
          <path d="M115 125 L150 40 C135 35, 115 45, 115 70 L115 125 Z" fill="#4ADE80" />
          <rect x="70" y="135" width="60" height="4" fill="#B91C1C" />
          <rect x="70" y="145" width="60" height="4" fill="#B91C1C" />
        </svg>
        <span className="font-bold text-lg text-brand-secondary">Sigma</span>
      </button>

      {/* Quick Actions & Avatar */}
      <div className="flex items-center gap-1">
        <button
          onClick={onNotificationsClick}
          className="p-2 text-brand-text hover:text-brand-secondary transition-colors rounded-full active:scale-90"
        >
          <span className="material-symbols-outlined text-[22px]">notifications</span>
        </button>
        <button
          onClick={onSettingsClick}
          className="p-2 text-brand-text hover:text-brand-secondary transition-colors rounded-full active:scale-90"
        >
          <span className="material-symbols-outlined text-[22px]">settings</span>
        </button>
        <button
          onClick={() => setActiveTab("profile")}
          className="ml-1 w-8 h-8 rounded-full border border-brand-primary overflow-hidden active:scale-90 transition-transform"
        >
          <img 
            src={profile.avatar} 
            alt="Profile avatar" 
            className="w-full h-full object-cover" 
          />
        </button>
        <button
          onClick={logout}
          className="p-2 text-brand-muted hover:text-red-400 transition-colors rounded-full active:scale-90 ml-1"
          title="Sign Out"
        >
          <span className="material-symbols-outlined text-[22px]">logout</span>
        </button>
      </div>
    </header>
  );
}

export function MobileBottomNav({
  activeTab,
  setActiveTab,
}: Pick<MobileHeaderNavProps, "activeTab" | "setActiveTab">) {
  const { user } = useSigma();

  return (
    <nav className="md:hidden fixed bottom-0 w-full bg-brand-surface border-t border-brand-primary flex justify-around items-center py-2 z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.3)]">
      <button
        onClick={() => setActiveTab("bookings")}
        className={`flex flex-col items-center gap-0.5 p-1 transition-all ${
          activeTab === "bookings" ? "text-brand-secondary" : "text-brand-muted hover:text-brand-text"
        }`}
      >
        <span className={`material-symbols-outlined text-[24px] ${activeTab === "bookings" ? "filled" : ""}`}>
          sports_tennis
        </span>
        <span className="text-[10px] font-bold tracking-wide">Bookings</span>
      </button>

      {user?.role === "admin" && (
        <button
          onClick={() => setActiveTab("inventory")}
          className={`flex flex-col items-center gap-0.5 p-1 transition-all ${
            activeTab === "inventory" ? "text-brand-secondary" : "text-brand-muted hover:text-brand-text"
          }`}
        >
          <span className={`material-symbols-outlined text-[24px] ${activeTab === "inventory" ? "filled" : ""}`}>
            inventory_2
          </span>
          <span className="text-[10px] font-bold tracking-wide">Inventory</span>
        </button>
      )}

      <button
        onClick={() => setActiveTab("profile")}
        className={`flex flex-col items-center gap-0.5 p-1 transition-all ${
          activeTab === "profile" ? "text-brand-secondary" : "text-brand-muted hover:text-brand-text"
        }`}
      >
        <span className={`material-symbols-outlined text-[24px] ${activeTab === "profile" ? "filled" : ""}`}>
          account_circle
        </span>
        <span className="text-[10px] font-bold tracking-wide">Profile</span>
      </button>

      {user?.role === "admin" && (
        <button
          onClick={() => setActiveTab("courts")}
          className={`flex flex-col items-center gap-0.5 p-1 transition-all ${
            activeTab === "courts" ? "text-brand-secondary" : "text-brand-muted hover:text-brand-text"
          }`}
        >
          <span className={`material-symbols-outlined text-[24px] ${activeTab === "courts" ? "filled" : ""}`}>
            grid_view
          </span>
          <span className="text-[10px] font-bold tracking-wide">Courts</span>
        </button>
      )}
    </nav>
  );
}
