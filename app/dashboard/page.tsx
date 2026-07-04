"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../components/Sidebar";
import { MobileHeader, MobileBottomNav } from "../../components/MobileHeaderNav";
import BookingsTab from "../../components/BookingsTab";
import InventoryTab from "../../components/InventoryTab";
import ProfileTab from "../../components/ProfileTab";
import CourtsTab from "../../components/CourtsTab";
import { useSigma } from "../context/SigmaContext";

export default function DashboardPage() {
  const router = useRouter();
  const { profile, user, isLoadingUser } = useSigma();
  const [activeTab, setActiveTab] = useState<"bookings" | "inventory" | "profile" | "courts">("bookings");
  const [isNewBookingModalOpen, setIsNewBookingModalOpen] = useState(false);

  // Notifications / Settings popup state
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    if (!isLoadingUser && !user) {
      router.replace("/login");
    }
  }, [isLoadingUser, user, router]);

  if (isLoadingUser || !user) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#06150b] select-none font-sans gap-4">
        <div className="w-10 h-10 border-4 border-brand-secondary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-bold text-brand-muted uppercase tracking-widest animate-pulse">Initializing Arena session...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-brand-floor text-brand-text overflow-hidden font-sans">
      {/* Desktop Left Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewBookingClick={() => setIsNewBookingModalOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header Bar */}
        <MobileHeader
          setActiveTab={setActiveTab}
          onNotificationsClick={() => setIsNotificationsOpen(true)}
          onSettingsClick={() => setIsSettingsOpen(true)}
        />

        {/* Desktop Top Header Bar (Hidden on Mobile) */}
        <header className="hidden md:flex justify-between items-center px-gutter py-4 bg-brand-surface border-b border-brand-primary sticky top-0 z-30 shadow-sm shrink-0">
          <div>
            <h2 className="text-xl font-bold text-brand-secondary select-none uppercase tracking-wide">
              {activeTab === "bookings"
                ? "Court Booking Hub"
                : activeTab === "inventory"
                ? "Equipment & Stock"
                : "Player Profile"}
            </h2>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Quick Actions */}
            <button 
              onClick={() => setIsNotificationsOpen(true)}
              className="p-2 text-brand-text hover:text-brand-secondary transition-colors rounded-full hover:bg-brand-primary/30 active:scale-90"
              title="Notifications"
            >
              <span className="material-symbols-outlined text-[22px]">notifications</span>
            </button>
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 text-brand-text hover:text-brand-secondary transition-colors rounded-full hover:bg-brand-primary/30 active:scale-90"
              title="Arena Settings"
            >
              <span className="material-symbols-outlined text-[22px]">settings</span>
            </button>

            {/* Profile Avatar Quick-link */}
            <button
              onClick={() => setActiveTab("profile")}
              className="ml-2 flex items-center gap-2.5 border border-brand-primary hover:border-brand-secondary pl-2 pr-3 py-1 rounded-full bg-brand-floor transition-colors active:scale-95 group text-left"
            >
              <img
                src={profile.avatar}
                alt="Avatar"
                className="w-7 h-7 rounded-full object-cover border border-brand-primary group-hover:border-brand-secondary transition-colors"
              />
              <span className="text-xs font-bold text-brand-text group-hover:text-brand-secondary transition-colors">
                {profile.name}
              </span>
            </button>
          </div>
        </header>

        {/* Tab Canvas Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-gutter pb-24 md:pb-8 max-w-7xl mx-auto w-full select-text">
          {activeTab === "bookings" && (
            <BookingsTab
              isNewBookingModalOpen={isNewBookingModalOpen}
              setIsNewBookingModalOpen={setIsNewBookingModalOpen}
            />
          )}
          {activeTab === "inventory" && user?.role === "admin" && <InventoryTab />}
          {activeTab === "profile" && <ProfileTab />}
          {activeTab === "courts" && user?.role === "admin" && <CourtsTab />}
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <MobileBottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>

      {/* Notifications Drawer Modal */}
      {isNotificationsOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="card-surface rounded-2xl max-w-sm w-full p-6 border border-brand-primary shadow-2xl relative">
            <button
              onClick={() => setIsNotificationsOpen(false)}
              className="absolute top-4 right-4 text-brand-muted hover:text-brand-text p-1 transition-colors"
            >
              <span className="material-symbols-outlined text-md">close</span>
            </button>

            <h3 className="text-base font-bold text-brand-text mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-brand-secondary">notifications</span>
              Arena Alerts
            </h3>
            
            <div className="flex flex-col gap-3 py-2">
              <div className="bg-brand-floor p-3 rounded-xl border border-brand-primary/50 flex gap-2">
                <span className="material-symbols-outlined text-brand-secondary text-md shrink-0">check_circle</span>
                <div>
                  <p className="text-xs font-bold text-brand-text">Booking Confirmed</p>
                  <p className="text-[10px] text-brand-muted mt-0.5">Court 4 booked successfully at 18:00.</p>
                </div>
              </div>
              
              <div className="bg-brand-floor p-3 rounded-xl border border-brand-primary/50 flex gap-2">
                <span className="material-symbols-outlined text-brand-accent text-md shrink-0">warning</span>
                <div>
                  <p className="text-xs font-bold text-brand-text">Low Inventory Warning</p>
                  <p className="text-[10px] text-brand-muted mt-0.5">Shuttlecocks (Tubes) stock is critical: 3 left.</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsNotificationsOpen(false)}
              className="w-full mt-4 bg-brand-primary text-brand-secondary hover:bg-brand-primary/80 transition-all font-bold text-xs py-2 px-4 rounded-xl text-center active:scale-95 duration-150 border border-brand-primary"
            >
              Close Alerts
            </button>
          </div>
        </div>
      )}

      {/* Settings Panel Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="card-surface rounded-2xl max-w-sm w-full p-6 border border-brand-primary shadow-2xl relative">
            <button
              onClick={() => setIsSettingsOpen(false)}
              className="absolute top-4 right-4 text-brand-muted hover:text-brand-text p-1 transition-colors"
            >
              <span className="material-symbols-outlined text-md">close</span>
            </button>

            <h3 className="text-base font-bold text-brand-text mb-1 flex items-center gap-2">
              <span className="material-symbols-outlined text-brand-secondary">settings</span>
              Sigma Configurations
            </h3>
            <p className="text-xs text-brand-muted mb-4">Manage overall system preferences.</p>

            <div className="flex flex-col gap-3 bg-brand-floor p-3 rounded-xl border border-brand-primary">
              <div className="flex justify-between items-center text-xs py-1">
                <span className="text-brand-text font-medium">Automatic Backups</span>
                <span className="text-brand-secondary font-bold">Enabled</span>
              </div>
              <div className="flex justify-between items-center text-xs py-1 border-t border-brand-primary/40">
                <span className="text-brand-text font-medium">TimeZone</span>
                <span className="text-brand-muted font-bold">Local (GMT+7)</span>
              </div>
              <div className="flex justify-between items-center text-xs py-1 border-t border-brand-primary/40">
                <span className="text-brand-text font-medium">Timeline Refresh Rate</span>
                <span className="text-brand-secondary font-bold">10s</span>
              </div>
              <div className="flex justify-between items-center text-xs py-1 border-t border-brand-primary/40">
                <span className="text-brand-text font-medium">API Logs</span>
                <span className="text-brand-muted font-bold">v1.2.0-canary</span>
              </div>
            </div>

            <button
              onClick={() => setIsSettingsOpen(false)}
              className="w-full mt-5 bg-brand-secondary text-[#00210c] hover:bg-brand-secondary/90 transition-all font-bold text-xs py-2.5 px-4 rounded-xl text-center active:scale-95 duration-150 shadow-md shadow-brand-secondary/15"
            >
              Save & Exit
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
