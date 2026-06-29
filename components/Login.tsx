"use client";

import React, { useState } from "react";
import { useSigma } from "../app/context/SigmaContext";

export default function Login() {
  const { login } = useSigma();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const success = await login(username, password);
      if (!success) {
        setError("Invalid username or password. Please try again.");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleShortcutClick = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setError(null);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#06150b] p-4 relative overflow-hidden select-none font-sans">
      {/* Decorative Blur Orbs */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-brand-primary/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-secondary/15 rounded-full blur-3xl pointer-events-none"></div>

      {/* Login Card */}
      <div className="w-full max-w-md bg-brand-surface/40 backdrop-blur-md border border-brand-primary/40 rounded-3xl p-8 shadow-2xl relative z-10 flex flex-col">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="bg-[#00210c] p-3 rounded-full border border-brand-primary shrink-0 mb-3 shadow-lg">
            <svg width="48" height="48" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
              <path d="M100 160 C120 160, 130 150, 130 130 L70 130 C70 150, 80 160, 100 160 Z" fill="#EF4444" />
              <path d="M75 125 L50 40 C65 35, 85 45, 85 70 L85 125 Z" fill="#14532D" />
              <path d="M90 125 L90 30 C90 30, 110 30, 110 30 L110 125 Z" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
              <path d="M115 125 L150 40 C135 35, 115 45, 115 70 L115 125 Z" fill="#4ADE80" />
              <rect x="70" y="135" width="60" height="4" fill="#B91C1C" />
              <rect x="70" y="145" width="60" height="4" fill="#B91C1C" />
            </svg>
          </div>
          <h2 className="font-extrabold text-2xl text-brand-text tracking-wide uppercase">Sigma Arena</h2>
          <p className="text-[10px] text-brand-secondary font-bold uppercase tracking-widest mt-1">Court Management System</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Username Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-brand-muted uppercase tracking-wider pl-1">Username</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted text-[20px]">person</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full bg-[#030e07] border border-brand-primary rounded-xl pl-10 pr-4 py-3 text-sm text-brand-text placeholder:text-brand-muted/70 focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-colors"
                autoComplete="off"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-brand-muted uppercase tracking-wider pl-1">Password</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted text-[20px]">lock</span>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-[#030e07] border border-brand-primary rounded-xl pl-10 pr-10 py-3 text-sm text-brand-text placeholder:text-brand-muted/70 focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-text transition-colors"
              >
                <span className="material-symbols-outlined text-[20px] select-none">
                  {showPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          {/* Validation Error Alert */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/40 text-red-400 text-xs font-medium px-4 py-2.5 rounded-xl flex items-center gap-2 animate-shake">
              <span className="material-symbols-outlined text-sm shrink-0">error</span>
              <span>{error}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-brand-secondary text-[#00210c] hover:bg-brand-secondary/90 transition-all font-bold text-sm py-3.5 rounded-xl text-center active:scale-98 duration-150 shadow-md shadow-brand-secondary/15 flex items-center justify-center gap-2 mt-2 disabled:opacity-70 disabled:pointer-events-none"
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-[#00210c] border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <span className="material-symbols-outlined text-sm font-bold">login</span>
                Sign In
              </>
            )}
          </button>
        </form>

        {/* Quick Credential Shortcuts */}
        <div className="mt-8 border-t border-brand-primary/40 pt-6">
          <p className="text-[10px] font-bold text-brand-muted uppercase tracking-wider text-center mb-4">Quick login credentials</p>
          <div className="grid grid-cols-2 gap-3">
            
            {/* Admin Shortcut */}
            <button
              onClick={() => handleShortcutClick("admin", "admin123")}
              className="bg-[#030e07]/60 hover:bg-[#030e07] border border-brand-primary/80 hover:border-brand-secondary rounded-xl p-3 flex flex-col items-center gap-1 transition-all group active:scale-95 text-left"
            >
              <div className="flex items-center gap-1.5 text-brand-secondary">
                <span className="material-symbols-outlined text-xs">admin_panel_settings</span>
                <span className="text-[10px] font-bold uppercase tracking-wider">Admin Role</span>
              </div>
              <span className="text-xs text-brand-text font-bold mt-1">admin / admin123</span>
            </button>

            {/* Player Shortcut */}
            <button
              onClick={() => handleShortcutClick("player", "player123")}
              className="bg-[#030e07]/60 hover:bg-[#030e07] border border-brand-primary/80 hover:border-brand-secondary rounded-xl p-3 flex flex-col items-center gap-1 transition-all group active:scale-95 text-left"
            >
              <div className="flex items-center gap-1.5 text-brand-secondary">
                <span className="material-symbols-outlined text-xs">sports_tennis</span>
                <span className="text-[10px] font-bold uppercase tracking-wider">Player Role</span>
              </div>
              <span className="text-xs text-brand-text font-bold mt-1">player / player123</span>
            </button>

          </div>
        </div>
      </div>
    </div>
  );
}
