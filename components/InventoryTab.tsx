"use client";

import React, { useState } from "react";
import { useSigma, InventoryItem } from "../app/context/SigmaContext";

export default function InventoryTab() {
  const { inventory, addInventoryItem, updateInventoryStock, user } = useSigma();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedItemForAdjust, setSelectedItemForAdjust] = useState<InventoryItem | null>(null);
  const [adjustQuantity, setAdjustQuantity] = useState(0);

  // New Item Form State
  const [newItemName, setNewItemName] = useState("");
  const [newItemCategory, setNewItemCategory] = useState("Rackets");
  const [newItemStock, setNewItemStock] = useState(10);
  const [newItemSku, setNewItemSku] = useState("");

  // Categories list
  const categories = ["All", "Rackets", "Consumables", "Grips"];

  // Filtered Inventory
  const filteredInventory = inventory.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate Stats
  const totalItemsCount = inventory.reduce((sum, item) => sum + item.stockLevel, 0);
  const lowStockCount = inventory.filter((item) => item.status === "Low Stock" || item.status === "Out of Stock").length;

  // Submit Handlers
  const handleAddNewItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addInventoryItem(newItemName, newItemCategory, newItemStock, newItemSku);
    setNewItemName("");
    setNewItemSku("");
    setNewItemStock(10);
    setIsAddModalOpen(false);
  };

  const handleAdjustStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItemForAdjust) {
      updateInventoryStock(selectedItemForAdjust.id, adjustQuantity);
      setSelectedItemForAdjust(null);
    }
  };

  // Icon Helper for Item Categories
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Rackets":
        return "sports_tennis";
      case "Consumables":
        return "animation";
      case "Grips":
        return "healing";
      default:
        return "inventory_2";
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up flex-1 min-w-0">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-bold text-2xl text-brand-text md:text-3xl">Inventory Management</h2>
          <p className="text-sm text-brand-muted mt-1">Track and manage equipment stock levels.</p>
        </div>
        {user?.role === "admin" && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-brand-secondary text-[#00210c] hover:bg-brand-secondary/90 transition-all font-bold text-sm py-2.5 px-4 rounded-xl flex items-center gap-1.5 self-stretch sm:self-auto justify-center active:scale-95 duration-150 shadow-md shadow-brand-secondary/15"
          >
            <span className="material-symbols-outlined text-md font-bold">add_circle</span>
            Add Product
          </button>
        )}
      </div>

      {/* Dashboard Stats Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Stock */}
        <div className="bg-brand-surface border border-brand-primary rounded-2xl p-5 flex flex-col justify-between h-32 relative overflow-hidden group">
          <div className="absolute inset-0 bg-brand-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="flex justify-between items-center z-10 select-none">
            <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Total Equipment Stock</span>
            <span className="material-symbols-outlined text-brand-secondary">inventory</span>
          </div>
          <div className="text-4xl font-extrabold text-brand-text z-10 leading-none">{totalItemsCount}</div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-brand-surface border border-brand-primary rounded-2xl p-5 flex flex-col justify-between h-32 relative overflow-hidden group">
          <div className="absolute inset-0 bg-brand-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="flex justify-between items-center z-10 select-none">
            <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Low Stock Warnings</span>
            <span className="material-symbols-outlined text-brand-accent">warning</span>
          </div>
          <div className={`text-4xl font-extrabold z-10 leading-none ${lowStockCount > 0 ? "text-brand-accent animate-pulse" : "text-brand-text"}`}>
            {lowStockCount}
          </div>
        </div>

        {/* Recent Deliveries */}
        <div className="bg-brand-surface border border-brand-primary rounded-2xl p-5 flex flex-col justify-between h-32 relative overflow-hidden group">
          <div className="absolute inset-0 bg-brand-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="flex justify-between items-center z-10 select-none">
            <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Recent Deliveries</span>
            <span className="material-symbols-outlined text-brand-secondary">local_shipping</span>
          </div>
          <div className="text-4xl font-extrabold text-brand-text z-10 leading-none">12</div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted">search</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search inventory SKU or name..."
            className="w-full bg-brand-surface border border-brand-primary rounded-xl pl-10 pr-4 py-2 text-sm text-brand-text placeholder:text-brand-muted focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-colors"
          />
        </div>

        {/* Category Filters */}
        <div className="flex gap-1 overflow-x-auto pb-1 md:pb-0">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all shrink-0 active:scale-95 ${
                selectedCategory === category
                  ? "bg-brand-primary text-brand-secondary border-brand-primary shadow-sm"
                  : "bg-brand-surface text-brand-muted border-brand-primary/50 hover:text-brand-text hover:border-brand-primary"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Data Table */}
      <div className="bg-brand-surface border border-brand-primary rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-brand-primary bg-brand-surface/40">
                <th className="text-[11px] font-bold text-brand-muted p-4 uppercase tracking-wider whitespace-nowrap">Item Name</th>
                <th className="text-[11px] font-bold text-brand-muted p-4 uppercase tracking-wider whitespace-nowrap">Category</th>
                <th className="text-[11px] font-bold text-brand-muted p-4 uppercase tracking-wider whitespace-nowrap">Stock Level</th>
                <th className="text-[11px] font-bold text-brand-muted p-4 uppercase tracking-wider whitespace-nowrap">Status</th>
                {user?.role === "admin" && (
                  <th className="text-[11px] font-bold text-brand-muted p-4 uppercase tracking-wider whitespace-nowrap text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-primary/40">
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sm text-brand-muted">
                    No matching equipment products found.
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item) => (
                  <tr key={item.id} className="hover:bg-brand-primary/5 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-brand-floor flex items-center justify-center border border-brand-primary shrink-0 select-none text-brand-secondary">
                          <span className="material-symbols-outlined">{getCategoryIcon(item.category)}</span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-brand-text truncate">{item.name}</p>
                          <p className="text-[10px] text-brand-muted mt-0.5 tracking-wider uppercase font-semibold">SKU: {item.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-brand-text font-medium">{item.category}</td>
                    <td className="p-4 text-sm font-bold text-brand-text">{item.stockLevel}</td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          item.status === "In Stock"
                            ? "bg-brand-secondary/15 text-brand-secondary border-brand-secondary/35 glow-secondary/15"
                            : item.status === "Low Stock"
                            ? "bg-brand-accent/15 text-brand-accent border-brand-accent/35 glow-accent/10"
                            : "bg-brand-muted/10 text-brand-muted border-brand-primary"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[12px] font-bold">
                          {item.status === "In Stock" ? "check_circle" : "warning"}
                        </span>
                        {item.status}
                      </span>
                    </td>
                    {user?.role === "admin" && (
                      <td className="p-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedItemForAdjust(item);
                            setAdjustQuantity(item.stockLevel);
                          }}
                          className="p-1.5 text-brand-muted hover:text-brand-secondary transition-all rounded-lg hover:bg-brand-primary/20 active:scale-90"
                          title="Adjust Stock"
                        >
                          <span className="material-symbols-outlined text-[20px]">edit</span>
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="card-surface rounded-2xl max-w-sm w-full p-6 border border-brand-primary shadow-2xl relative">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 text-brand-muted hover:text-brand-text p-1 transition-colors"
            >
              <span className="material-symbols-outlined text-md">close</span>
            </button>

            <h3 className="text-lg font-bold text-brand-text mb-1">Add Product</h3>
            <p className="text-xs text-brand-muted mb-4">Register new equipment or consumable items.</p>

            <form onSubmit={handleAddNewItemSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Product Name</label>
                <input
                  type="text"
                  required
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="e.g. Wilson Pro Staff"
                  className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text placeholder:text-brand-muted focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Category</label>
                  <select
                    value={newItemCategory}
                    onChange={(e) => setNewItemCategory(e.target.value)}
                    className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                  >
                    <option value="Rackets">Rackets</option>
                    <option value="Consumables">Consumables</option>
                    <option value="Grips">Grips</option>
                    <option value="Others">Others</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">SKU Code</label>
                  <input
                    type="text"
                    value={newItemSku}
                    onChange={(e) => setNewItemSku(e.target.value)}
                    placeholder="e.g. RC-004"
                    className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text placeholder:text-brand-muted focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-brand-muted uppercase tracking-wide mb-1.5">Initial Stock Level</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={newItemStock}
                  onChange={(e) => setNewItemStock(Number(e.target.value))}
                  className="w-full bg-brand-floor border border-brand-primary rounded-xl py-2 px-3 text-sm text-brand-text focus:border-brand-secondary focus:ring-1 focus:ring-brand-secondary focus:outline-none transition-all"
                />
              </div>

              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 bg-brand-floor border border-brand-primary text-brand-text hover:bg-brand-surface transition-all font-bold text-sm py-2.5 px-4 rounded-xl text-center active:scale-95 duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-brand-secondary text-[#00210c] hover:bg-brand-secondary/90 transition-all font-bold text-sm py-2.5 px-4 rounded-xl text-center active:scale-95 duration-150 shadow-md shadow-brand-secondary/15"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Adjust Quantity Modal */}
      {selectedItemForAdjust && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="card-surface rounded-2xl max-w-sm w-full p-6 border border-brand-primary shadow-2xl relative">
            <button
              onClick={() => setSelectedItemForAdjust(null)}
              className="absolute top-4 right-4 text-brand-muted hover:text-brand-text p-1 transition-colors"
            >
              <span className="material-symbols-outlined text-md">close</span>
            </button>

            <h3 className="text-lg font-bold text-brand-text mb-1">Adjust Stock</h3>
            <p className="text-xs text-brand-muted mb-4">Modify stock count for <span className="font-semibold text-brand-text">{selectedItemForAdjust.name}</span>.</p>

            <form onSubmit={handleAdjustStockSubmit} className="flex flex-col gap-4">
              <div className="flex items-center justify-center gap-4 bg-brand-floor border border-brand-primary rounded-2xl p-4">
                <button
                  type="button"
                  onClick={() => setAdjustQuantity((q) => Math.max(0, q - 1))}
                  className="w-10 h-10 rounded-full bg-brand-primary border border-brand-primary hover:border-brand-secondary/60 text-brand-secondary flex items-center justify-center font-bold text-xl active:scale-90 transition-all select-none"
                >
                  -
                </button>
                <input
                  type="number"
                  min="0"
                  value={adjustQuantity}
                  onChange={(e) => setAdjustQuantity(Math.max(0, Number(e.target.value)))}
                  className="w-20 bg-transparent text-center font-display text-2xl text-brand-text border-b border-brand-primary focus:border-brand-secondary focus:outline-none py-1"
                />
                <button
                  type="button"
                  onClick={() => setAdjustQuantity((q) => q + 1)}
                  className="w-10 h-10 rounded-full bg-brand-primary border border-brand-primary hover:border-brand-secondary/60 text-brand-secondary flex items-center justify-center font-bold text-xl active:scale-90 transition-all select-none"
                >
                  +
                </button>
              </div>

              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setSelectedItemForAdjust(null)}
                  className="flex-1 bg-brand-floor border border-brand-primary text-brand-text hover:bg-brand-surface transition-all font-bold text-sm py-2.5 px-4 rounded-xl text-center active:scale-95 duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-brand-secondary text-[#00210c] hover:bg-brand-secondary/90 transition-all font-bold text-sm py-2.5 px-4 rounded-xl text-center active:scale-95 duration-150 shadow-md shadow-brand-secondary/15"
                >
                  Save Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
