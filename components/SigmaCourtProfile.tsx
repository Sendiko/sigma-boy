"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSigma } from "../app/context/SigmaContext";

export default function SigmaCourtProfile() {
  const { user } = useSigma();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen w-full bg-[#06150b] text-brand-text font-sans selection:bg-brand-secondary selection:text-[#00210c]">
      {/* Nav Header */}
      <header className="fixed top-0 w-full bg-brand-floor/90 backdrop-blur-md border-b border-brand-primary/40 flex items-center justify-between px-gutter h-16 z-50 transition-all duration-200">
        <div className="flex items-center gap-2.5">
          {/* Shuttlecock Logo SVG */}
          <div className="bg-[#00210c] p-1 rounded-full border border-brand-primary/70 shadow-md flex items-center justify-center shrink-0">
            <svg width="24" height="24" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
              <path d="M100 160 C120 160, 130 150, 130 130 L70 130 C70 150, 80 160, 100 160 Z" fill="#EF4444" />
              <path d="M75 125 L50 40 C65 35, 85 45, 85 70 L85 125 Z" fill="#14532D" />
              <path d="M90 125 L90 30 C90 30, 110 30, 110 30 L110 125 Z" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
              <path d="M115 125 L150 40 C135 35, 115 45, 115 70 L115 125 Z" fill="#4ADE80" />
              <rect x="70" y="135" width="60" height="4" fill="#B91C1C" />
              <rect x="70" y="145" width="60" height="4" fill="#B91C1C" />
            </svg>
          </div>
          <span className="font-sans text-xl font-extrabold text-brand-secondary tracking-tighter uppercase leading-none">Sigma</span>
        </div>

        {/* Mobile menu trigger */}
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden text-brand-text hover:text-brand-secondary transition-colors duration-200 p-2"
        >
          <span className="material-symbols-outlined text-[24px]">
            {isMobileMenuOpen ? "close" : "menu"}
          </span>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex gap-6 items-center">
          <a className="text-brand-text hover:text-brand-secondary transition-colors font-semibold text-[14px] uppercase tracking-wider" href="#features">Courts</a>
          <a className="text-brand-text hover:text-brand-secondary transition-colors font-semibold text-[14px] uppercase tracking-wider" href="#ready">Bookings</a>
          {user ? (
            <Link 
              href="/dashboard" 
              className="bg-brand-primary/40 border border-brand-primary text-brand-secondary font-bold text-[14px] uppercase tracking-wider px-6 py-2 rounded-xl hover:bg-brand-primary transition-all shadow-md shadow-brand-primary/10 flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">dashboard</span>
              Dashboard
            </Link>
          ) : (
            <Link 
              href="/login" 
              className="bg-brand-secondary text-[#00210c] font-bold text-[14px] uppercase tracking-wider px-6 py-2 rounded-xl hover:bg-brand-secondary/90 transition-all hover:scale-[0.98] flex items-center gap-1.5 shadow-md shadow-brand-secondary/10"
            >
              <span className="material-symbols-outlined text-[18px]">login</span>
              Sign In
            </Link>
          )}
        </nav>

        {/* Mobile Dropdown Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="absolute top-16 left-0 right-0 bg-[#06150b]/95 backdrop-blur-md border-b border-brand-primary/60 p-gutter flex flex-col gap-4 md:hidden shadow-2xl animate-fade-in z-50">
            <a 
              className="text-brand-text hover:text-brand-secondary font-semibold text-[14px] uppercase tracking-wider py-1.5" 
              href="#features" 
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Courts
            </a>
            <a 
              className="text-brand-text hover:text-brand-secondary font-semibold text-[14px] uppercase tracking-wider py-1.5" 
              href="#ready" 
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Bookings
            </a>
            {user ? (
              <Link
                href="/dashboard"
                className="bg-brand-primary text-brand-secondary font-semibold text-[14px] uppercase tracking-wider px-6 py-2.5 rounded-xl text-center border border-brand-primary hover:bg-brand-primary transition-all flex items-center justify-center gap-2 mt-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="material-symbols-outlined text-[20px]">dashboard</span>
                Dashboard
              </Link>
            ) : (
              <Link
                href="/login"
                className="bg-brand-secondary text-[#00210c] font-semibold text-[14px] uppercase tracking-wider px-6 py-2.5 rounded-xl text-center hover:bg-brand-secondary/90 transition-all flex items-center justify-center gap-2 mt-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="material-symbols-outlined text-[20px]">login</span>
                Sign In
              </Link>
            )}
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="pt-16 md:pt-0">
        {/* Hero Section */}
        <section className="relative min-h-[85vh] md:min-h-[75vh] flex items-center justify-center px-4 md:px-gutter overflow-hidden">
          {/* Background Image */}
          <div className="absolute inset-0 z-0">
            <div className="absolute inset-0 bg-gradient-to-t from-[#06150b] via-[#06150b]/80 to-transparent z-10"></div>
            <div className="absolute inset-0 bg-[#06150b]/40 z-10"></div>
            <img 
              className="w-full h-full object-cover filter brightness-75" 
              alt="Elite Badminton Court backdrop" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCTtZ7wyois5b1RfMFpks53Dcy-qYOfLfmX4stsuqgKS13CCwtPrSwRnjtCp5-HVWsr2rmdHcSHO8i4FpgdtkQNQgQsTMM1bSmP5ktLewdK1_hJ0VdSGK0byeN0hsyJSO8qDUOtdbDPVHho1_mc1_4DBVp3-T8gduLSlTPF9h1MJwAavkREfZ6WZr3YmuSkdZ79SCZ6CJVzSGHnRuNPstOXMGp7u6bUr2Odf-eOPDGUb3U_Cckh1kVvYKfAztdgOHSGv5t1Zs6RpHOZ"
            />
          </div>
          
          <div className="relative z-20 text-center max-w-4xl mx-auto flex flex-col items-center">
            <h1 className="font-sans text-[40px] md:text-[64px] lg:text-[80px] font-extrabold leading-[1.1] tracking-[-0.04em] mb-4 md:mb-6 text-brand-text">
              Master the Court.<br className="hidden md:block" />
              <span className="text-brand-secondary drop-shadow-[0_0_15px_rgba(74,222,128,0.3)]">Experience Sigma.</span>
            </h1>
            <p className="font-sans text-[16px] md:text-[20px] font-medium text-brand-text-muted max-w-2xl mx-auto mb-8 md:mb-10 leading-[1.6]">
              Elite professional badminton courts engineered for optimal performance. High-visibility lighting, shock-absorbing floors, and a dedicated environment for champions.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto px-4 sm:px-0">
              <Link 
                href={user ? "/dashboard" : "/login"}
                className="bg-brand-secondary text-[#00210c] font-bold text-[16px] uppercase tracking-wider px-8 py-4 rounded-xl hover:bg-brand-secondary/95 hover:scale-[0.98] transition-all duration-200 w-full sm:w-auto flex items-center justify-center gap-2 shadow-lg shadow-brand-secondary/20"
              >
                Book Now
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>calendar_today</span>
              </Link>
              <a 
                href="#features" 
                className="bg-brand-surface/40 backdrop-blur-sm border-2 border-brand-primary text-brand-text font-bold text-[16px] uppercase tracking-wider px-8 py-4 rounded-xl hover:border-brand-secondary hover:text-brand-secondary transition-all duration-200 w-full sm:w-auto text-center"
              >
                View Rates
              </a>
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section id="features" className="py-16 md:py-24 px-4 md:px-gutter max-w-7xl mx-auto">
          <div className="mb-12 md:mb-16">
            <h2 className="font-sans text-[32px] md:text-[40px] font-bold tracking-tight text-brand-text mb-4">Elite Infrastructure.</h2>
            <p className="font-sans text-[18px] text-brand-text-muted max-w-2xl">Every detail of Sigma is designed to elevate your game, from the flooring beneath your feet to the lights above.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
            {/* Feature 1: Pro Courts (Large card) */}
            <div className="md:col-span-8 bg-brand-surface/30 rounded-[24px] border border-brand-primary/50 p-6 md:p-8 flex flex-col justify-end relative overflow-hidden min-h-[350px] group hover:border-brand-primary transition-colors">
              <div className="absolute inset-0 z-0">
                <img 
                  className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700 filter brightness-75" 
                  alt="Synthetic flooring mat details"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAN1uKRE_KS_CV7Y11lNDM6RQ-1yM3MJ0V6XWxTszjqOp3cxMSdfdKVUOYSZ7mQ6L6XwoV47gcE7jPx3QdunnrWYQ9q3wACHIvzQXYbP-rC8UpfNiyx50bff64Ts35guuf_qoS5iTZH4LRLFqB8EejHNRN6Yn9W9YKv348I_OcC44uUhgE5HuneHnQ0CFxZjJaJUCKdDfZLxAYOFe3Gicqi5XrWUl3dxpGpVLFLd6NxfCtyBGY6Nlvl0RQ458SWXjVV6Vgu9a01JvZp" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06150b] via-[#06150b]/60 to-transparent"></div>
              </div>
              
              <div className="relative z-10 mt-auto">
                <div className="bg-brand-primary text-brand-secondary w-12 h-12 rounded-xl flex items-center justify-center mb-4 border border-brand-secondary/20">
                  <span className="material-symbols-outlined text-[28px]">sports_tennis</span>
                </div>
                <h3 className="font-sans text-[24px] font-bold text-brand-text mb-2">Pro Courts</h3>
                <p className="font-sans text-[16px] text-brand-text-muted max-w-md">BWF-approved synthetic flooring designed for ultimate grip and shock absorption, reducing injury risk and enhancing speed.</p>
              </div>
            </div>

            {/* Feature 2: Lighting (Small card) */}
            <div className="md:col-span-4 bg-brand-surface/40 rounded-[24px] border border-brand-primary/50 p-6 flex flex-col relative overflow-hidden group hover:border-brand-primary transition-colors justify-between min-h-[350px]">
              <div className="absolute inset-0 z-0 opacity-20">
                <div className="w-full h-full bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-brand-secondary/30 to-transparent"></div>
              </div>
              
              <div className="relative z-10 bg-[#06150b] text-brand-text w-12 h-12 rounded-xl flex items-center justify-center border border-brand-primary mb-6 shadow-md shadow-brand-secondary/5">
                <span className="material-symbols-outlined text-[28px] text-brand-secondary">lightbulb</span>
              </div>
              
              <div className="relative z-10">
                <h3 className="font-sans text-[24px] font-bold text-brand-text mb-2">Optimal Lighting</h3>
                <p className="font-sans text-[14px] text-brand-text-muted leading-relaxed">Anti-glare LED arrays positioned to eliminate blind spots. Track the shuttle with perfect clarity from any angle.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Booking Section */}
        <section id="ready" className="py-16 px-4 md:px-gutter max-w-5xl mx-auto mb-12">
          <div className="bg-brand-surface rounded-[24px] p-8 md:p-12 text-center relative overflow-hidden border border-brand-primary/50">
            <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-brand-secondary/5 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-64 h-64 bg-brand-secondary/5 rounded-full blur-3xl"></div>
            
            <div className="relative z-10">
              <h2 className="font-sans text-[32px] md:text-[48px] font-bold text-brand-text mb-4">Ready to Play?</h2>
              <p className="font-sans text-[16px] md:text-[18px] text-brand-text-muted max-w-lg mx-auto mb-8">Secure your court time instantly. Join the elite community at Sigma.</p>
              <Link 
                href={user ? "/dashboard" : "/login"}
                className="inline-block bg-brand-secondary text-[#00210c] font-bold text-[16px] uppercase tracking-wider px-10 py-4 rounded-xl hover:bg-brand-secondary/90 hover:scale-[0.98] transition-all duration-200 shadow-lg shadow-brand-secondary/20 animate-pulse"
              >
                Book Now
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
