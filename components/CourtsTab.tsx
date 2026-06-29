"use client";

import React, { useState } from "react";
import { useSigma, Court } from "../app/context/SigmaContext";

export default function CourtsTab() {
  const { courts, addCourt, updateCourt, deleteCourt } = useSigma();

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedCourt, setSelectedCourt] = useState<Court | null>(null);

  // Form State - Add Court
  const [newId, setNewId] = useState("");
  const [newName, setNewName] = useState("");
  const [newIsPremium, setNewIsPremium] = useState(false);
  const [newStatus, setNewStatus] = useState<"Available" | "Maintenance" | "Out of Service">("Available");

  // Form State - Edit Court
  const [editName, setEditName] = useState("");
  const [editIsPremium, setEditIsPremium] = useState(false);
  const [editStatus, setEditStatus] = useState<"Available" | "Maintenance" | "Out of Service">("Available");

  // Actions
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newId || !newName) return;
    await addCourt(newId.toUpperCase(), newName, newIsPremium, newStatus);
    setNewId("");
    setNewName("");
    setNewIsPremium(false);
    setNewStatus("Available");
    setIsAddModalOpen(false);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourt || !editName) return;
    await updateCourt(selectedCourt.id, editName, editIsPremium, editStatus);
    setIsEditModalOpen(false);
    setSelectedCourt(null);
  };

  const openEditModal = (court: Court) => {
    setSelectedCourt(court);
    setEditName(court.name);
    setEditIsPremium(court.isPremium);
    setEditStatus(court.status);
    setIsEditModalOpen(true);
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up flex-1 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-bold text-2xl text-brand-text md:text-3xl">Court Management</h2>
          <p className="text-sm text-brand-muted mt-1">Configure premium structures and active booking slots.</p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-brand-secondary text-[#00210c] hover:bg-brand-secondary/90 transition-all font-bold text-sm py-2.5 px-4 rounded-xl flex items-center gap-1.5 self-stretch sm:self-auto justify-center active:scale-95 duration-150 shadow-md shadow-brand-secondary/15 cursor-pointer"
        >
          <span className="material-symbols-outlined text-md font-bold">add_circle</span>
          Add Court
        </button>
      </div>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card-surface p-4 rounded-2xl border border-brand-primary flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-extrabold text-brand-text">{courts.length}</span>
          <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider mt-1">Total Courts</span>
        </div>
        <div className="card-surface p-4 rounded-2xl border border-brand-primary flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-extrabold text-brand-secondary">
            {courts.filter((c) => c.status === "Available").length}
          </span>
          <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider mt-1">Available</span>
        </div>
        <div className="card-surface p-4 rounded-2xl border border-brand-primary flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-extrabold text-yellow-400">
            {courts.filter((c) => c.status === "Maintenance").length}
          </span>
          <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider mt-1">Maintenance</span>
        </div>
        <div className="card-surface p-4 rounded-2xl border border-brand-primary flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-extrabold text-brand-secondary">
            {courts.filter((c) => c.isPremium).length}
          </span>
          <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider mt-1">Premium Slots</span>
        </div>
      </div>

      {/* Courts Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {courts.map((court) => (
          <div
            key={court.id}
            className="card-surface rounded-2xl p-5 border border-brand-primary flex flex-col gap-4 relative overflow-hidden group hover:border-brand-secondary/40 transition-colors"
          >
            {/* Top row */}
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-bold text-brand-muted uppercase tracking-wider">{court.id}</span>
                <h3 className="text-lg font-bold text-brand-text leading-tight mt-0.5">{court.name}</h3>
              </div>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  court.status === "Available"
                    ? "bg-green-500/15 text-green-400 border-green-500/30"
                    : court.status === "Maintenance"
                    ? "bg-yellow-500/15 text-yellow-400 border-yellow-500/30"
                    : "bg-brand-accent/15 text-brand-accent border-brand-accent/35"
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                {court.status}
              </span>
            </div>

            {/* Badges */}
            <div className="flex gap-2">
              {court.isPremium ? (
                <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-brand-secondary/15 text-brand-secondary border border-brand-secondary/35 px-2 py-0.5 rounded-full glow-secondary/10">
                  <span className="material-symbols-outlined text-[10px]">star</span>
                  Premium Court
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-brand-primary/20 text-brand-text border border-brand-primary px-2 py-0.5 rounded-full">
                  Standard Court
                </span>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex gap-2.5 mt-2 border-t border-brand-primary/50 pt-4">
              <button
                onClick={() => openEditModal(court)}
                className="flex-1 bg-brand-primary/50 hover:bg-brand-primary text-brand-text border border-brand-primary transition-all font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1 active:scale-95 duration-150 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">edit</span>
                Modify
              </button>
              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to delete ${court.name}? This will cancel all bookings on this court!`)) {
                    deleteCourt(court.id);
                  }
                }}
                className="bg-brand-accent/10 hover:bg-brand-accent/20 text-brand-accent border border-brand-accent/30 transition-all font-bold text-xs p-2 rounded-xl flex items-center justify-center active:scale-95 duration-150 cursor-pointer"
                title="Remove Court"
              >
                <span className="material-symbols-outlined text-sm">delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Court Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="card-surface rounded-2xl max-w-sm w-full p-6 border border-brand-primary shadow-2xl relative">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 text-brand-muted hover:text-brand-text p-1 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-md">close</span>
            </button>

            <h3 className="text-lg font-bold text-brand-text mb-1">Add Court</h3>
            <p className="text-xs text-brand-muted mb-4">Register a new arena court space slot.</p>

            <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Court ID</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. C7"
                  value={newId}
                  onChange={(e) => setNewId(e.target.value)}
                  className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text placeholder:text-brand-muted focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Court Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Court 7"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text placeholder:text-brand-muted focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as any)}
                  className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                >
                  <option value="Available">Available</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Out of Service">Out of Service</option>
                </select>
              </div>

              <div className="flex items-center gap-2 mt-1">
                <input
                  type="checkbox"
                  id="newIsPremium"
                  checked={newIsPremium}
                  onChange={(e) => setNewIsPremium(e.target.checked)}
                  className="w-4 h-4 rounded border-brand-primary bg-brand-floor text-brand-secondary focus:ring-0 focus:ring-offset-0"
                />
                <label htmlFor="newIsPremium" className="text-xs font-semibold text-brand-text select-none cursor-pointer">
                  Designate as Premium court
                </label>
              </div>

              <div className="flex gap-3 mt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 bg-brand-floor border border-brand-primary text-brand-text hover:bg-brand-surface transition-all font-bold text-sm py-2.5 px-4 rounded-xl text-center active:scale-95 duration-150 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-brand-secondary text-[#00210c] hover:bg-brand-secondary/90 transition-all font-bold text-sm py-2.5 px-4 rounded-xl text-center active:scale-95 duration-150 shadow-md shadow-brand-secondary/15 cursor-pointer"
                >
                  Add Court
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Court Modal */}
      {isEditModalOpen && selectedCourt && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="card-surface rounded-2xl max-w-sm w-full p-6 border border-brand-primary shadow-2xl relative">
            <button
              onClick={() => {
                setIsEditModalOpen(false);
                setSelectedCourt(null);
              }}
              className="absolute top-4 right-4 text-brand-muted hover:text-brand-text p-1 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-md">close</span>
            </button>

            <h3 className="text-lg font-bold text-brand-text mb-1">Modify Court</h3>
            <p className="text-xs text-brand-muted mb-4">Edit properties for {selectedCourt.id}.</p>

            <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Court Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Court 1"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as any)}
                  className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                >
                  <option value="Available">Available</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Out of Service">Out of Service</option>
                </select>
              </div>

              <div className="flex items-center gap-2 mt-1">
                <input
                  type="checkbox"
                  id="editIsPremium"
                  checked={editIsPremium}
                  onChange={(e) => setEditIsPremium(e.target.checked)}
                  className="w-4 h-4 rounded border-brand-primary bg-brand-floor text-brand-secondary focus:ring-0 focus:ring-offset-0"
                />
                <label htmlFor="editIsPremium" className="text-xs font-semibold text-brand-text select-none cursor-pointer">
                  Designate as Premium court
                </label>
              </div>

              <div className="flex gap-3 mt-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setSelectedCourt(null);
                  }}
                  className="flex-1 bg-brand-floor border border-brand-primary text-brand-text hover:bg-brand-surface transition-all font-bold text-sm py-2.5 px-4 rounded-xl text-center active:scale-95 duration-150 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-brand-secondary text-[#00210c] hover:bg-brand-secondary/90 transition-all font-bold text-sm py-2.5 px-4 rounded-xl text-center active:scale-95 duration-150 shadow-md shadow-brand-secondary/15 cursor-pointer"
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
