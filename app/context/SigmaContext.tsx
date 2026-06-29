"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface Booking {
  id: string;
  playerName: string;
  courtId: string; // e.g. "C1", "C2", "C3", "C4", "C5", "C6"
  courtName: string; // e.g. "Court 1", "Court 2", etc.
  startTime: string; // e.g. "14:00"
  duration: string; // e.g. "1 Hour", "1.5 Hours", "2 Hours"
  type: string; // e.g. "Doubles Practice", "Solo Drills", "Tournament"
  status: "Confirmed" | "Pending";
  bookingDate?: string;
}

export interface Court {
  id: string;
  name: string;
  isPremium: boolean;
  status: "Available" | "Maintenance" | "Out of Service";
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  stockLevel: number;
  sku: string;
  status: "In Stock" | "Low Stock" | "Out of Stock";
}

export interface Profile {
  name: string;
  membership: string;
  bio: string;
  avatar: string;
  matchesPlayed: number;
  winRate: number;
  skills: {
    speed: number;
    stamina: number;
    accuracy: number;
    agility: number;
  };
}

export interface Activity {
  id: string;
  description: string;
  icon: string; // Material symbol icon name
  time: string;
}

interface SigmaContextType {
  bookings: Booking[];
  inventory: InventoryItem[];
  profile: Profile;
  activities: Activity[];
  user: { username: string; role: "admin" | "user"; profileId: string } | null;
  isLoadingUser: boolean;
  courts: Court[];
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  addBooking: (playerName: string, courtId: string, startTime: string, duration: string, type: string, bookingDate?: string) => void;
  cancelBooking: (id: string) => void;
  addInventoryItem: (name: string, category: string, stockLevel: number, sku: string) => void;
  updateInventoryStock: (id: string, newStock: number) => void;
  updateProfile: (updatedProfile: Partial<Profile>) => void;
  addActivity: (description: string, icon: string) => void;
  addCourt: (id: string, name: string, isPremium: boolean, status: string) => Promise<void>;
  updateCourt: (id: string, name: string, isPremium: boolean, status: string) => Promise<void>;
  deleteCourt: (id: string) => Promise<void>;
}

const SigmaContext = createContext<SigmaContextType | undefined>(undefined);

export function SigmaProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SigmaContextType["user"]>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [courts, setCourts] = useState<Court[]>([]);
  const [profile, setProfile] = useState<Profile>({
    name: "Alex Mercer",
    membership: "Pro Member",
    bio: "Aggressive baseline player. Focus on stamina and shot accuracy. Managing team 'Sigma Strikers'.",
    avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuD2a4tJyQghEBhkZ2w6e4ON4qH4CPxEV_7QmH-KPzGkrykXp1yeKfNZ6LEUB-zlDasYXRSrDNeKzWC9fo3P5IcrNyZxLqz8RbHx_lSb9OVNe32oc8VBmPZ0TQfi0stYdz6YroA2zv5dAUHt_52ElaYmbYzNwVfweZimXGjr46swSNmzgWGcp-53UsaMjgxTGIC-98gSdiBU-iHWRscDsAc8FI0hEtBXsbbTIoUu5K2CTSlCzCY4dR6BVyRhyTuR8nBw-NJPuxAtwYrN",
    matchesPlayed: 142,
    winRate: 68,
    skills: {
      speed: 85,
      stamina: 90,
      accuracy: 75,
      agility: 80,
    },
  });
  const [activities, setActivities] = useState<Activity[]>([]);

  // Client-side relative time formatter helper
  const getRelativeTime = (timestamp: number): string => {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "Just now";
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return `${minutes} min${minutes > 1 ? "s" : ""} ago`;
    const days = Math.floor(diff / 86400000);
    if (days < 1) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    if (days === 1) return "Yesterday";
    return `${days} day${days > 1 ? "s" : ""} ago`;
  };

  // Helper to refresh activities from backend
  const refreshActivities = async () => {
    try {
      const res = await fetch("/api/activities");
      if (res.ok) {
        const data = await res.json();
        const mapped = data.map((item: any) => ({
          id: item.id,
          description: item.description,
          icon: item.icon,
          time: getRelativeTime(item.createdAt),
        }));
        setActivities(mapped);
      }
    } catch (err) {
      console.error("Failed to refresh activities", err);
    }
  };

  // Helper to load all dashboard data once authenticated
  const loadDashboardData = async () => {
    try {
      const [bookingsRes, inventoryRes, profileRes, activitiesRes, courtsRes] = await Promise.all([
        fetch("/api/bookings"),
        fetch("/api/inventory"),
        fetch("/api/profile"),
        fetch("/api/activities"),
        fetch("/api/courts"),
      ]);

      if (bookingsRes.ok) {
        const bookingsData = await bookingsRes.json();
        setBookings(bookingsData);
      }
      if (inventoryRes.ok) {
        const inventoryData = await inventoryRes.json();
        setInventory(inventoryData);
      }
      if (profileRes.ok) {
        const profileData = await profileRes.json();
        setProfile(profileData);
      }
      if (courtsRes.ok) {
        const courtsData = await courtsRes.json();
        setCourts(courtsData);
      }
      if (activitiesRes.ok) {
        const activitiesData = await activitiesRes.json();
        const mapped = activitiesData.map((item: any) => ({
          id: item.id,
          description: item.description,
          icon: item.icon,
          time: getRelativeTime(item.createdAt),
        }));
        setActivities(mapped);
      }
    } catch (error) {
      console.error("Failed to load dashboard data", error);
    }
  };

  // Load user session on mount
  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated) {
            setUser(data.user);
            await loadDashboardData();
          }
        }
      } catch (err) {
        console.error("Error checking user session", err);
      } finally {
        setIsLoadingUser(false);
      }
    }
    checkSession();
  }, []);

  // Login handler
  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (res.ok) {
        const userData = await res.json();
        setUser(userData);
        await loadDashboardData();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Login failed", err);
      return false;
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        setUser(null);
        setBookings([]);
        setInventory([]);
        setActivities([]);
      }
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  // Activity logger (manually inserts activity log entry)
  const addActivity = async (description: string, icon: string) => {
    try {
      const res = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, icon }),
      });
      if (res.ok) {
        const newActivity = await res.json();
        setActivities((prev) => [
          {
            id: newActivity.id,
            description: newActivity.description,
            icon: newActivity.icon,
            time: getRelativeTime(newActivity.createdAt),
          },
          ...prev,
        ]);
      }
    } catch (error) {
      console.error("Failed to add activity log", error);
    }
  };

  // Booking handlers
  const addBooking = async (
    playerName: string,
    courtId: string,
    startTime: string,
    duration: string,
    type: string,
    bookingDate?: string
  ) => {
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerName, courtId, startTime, duration, type, bookingDate }),
      });
      if (res.ok) {
        const newBooking = await res.json();
        setBookings((prev) => [...prev, newBooking]);
        await refreshActivities();
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to create booking: Time slot conflict.");
      }
    } catch (error) {
      console.error("Failed to create booking", error);
    }
  };

  const cancelBooking = async (id: string) => {
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setBookings((prev) => prev.filter((b) => b.id !== id));
        await refreshActivities();
      }
    } catch (error) {
      console.error("Failed to cancel booking", error);
    }
  };

  // Inventory handlers
  const addInventoryItem = async (name: string, category: string, stockLevel: number, sku: string) => {
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, category, stockLevel, sku }),
      });
      if (res.ok) {
        const newItem = await res.json();
        setInventory((prev) => [...prev, newItem]);
        await refreshActivities();
      }
    } catch (error) {
      console.error("Failed to add product to inventory", error);
    }
  };

  const updateInventoryStock = async (id: string, newStock: number) => {
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stockLevel: newStock }),
      });
      if (res.ok) {
        const updatedItem = await res.json();
        setInventory((prev) =>
          prev.map((item) => (item.id === id ? updatedItem : item))
        );
        await refreshActivities();
      }
    } catch (error) {
      console.error("Failed to adjust stock", error);
    }
  };

  // Profile handlers
  const updateProfile = async (updatedFields: Partial<Profile>) => {
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields),
      });
      if (res.ok) {
        const updatedProfile = await res.json();
        setProfile(updatedProfile);
        await refreshActivities();
      }
    } catch (error) {
      console.error("Failed to update profile details", error);
    }
  };

  // Court handlers
  const addCourt = async (id: string, name: string, isPremium: boolean, status: string) => {
    try {
      const res = await fetch("/api/courts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, name, isPremium, status }),
      });
      if (res.ok) {
        const newCourt = await res.json();
        setCourts((prev) => [...prev, newCourt]);
        await refreshActivities();
      }
    } catch (error) {
      console.error("Failed to add court", error);
    }
  };

  const updateCourt = async (id: string, name: string, isPremium: boolean, status: string) => {
    try {
      const res = await fetch(`/api/courts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, isPremium, status }),
      });
      if (res.ok) {
        const updated = await res.json();
        setCourts((prev) => prev.map((c) => (c.id === id ? updated : c)));
        const bookingsRes = await fetch("/api/bookings");
        if (bookingsRes.ok) {
          setBookings(await bookingsRes.json());
        }
        await refreshActivities();
      }
    } catch (error) {
      console.error("Failed to update court", error);
    }
  };

  const deleteCourt = async (id: string) => {
    try {
      const res = await fetch(`/api/courts/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCourts((prev) => prev.filter((c) => c.id !== id));
        setBookings((prev) => prev.filter((b) => b.courtId !== id));
        await refreshActivities();
      }
    } catch (error) {
      console.error("Failed to delete court", error);
    }
  };

  return (
    <SigmaContext.Provider
      value={{
        bookings,
        inventory,
        profile,
        activities,
        user,
        isLoadingUser,
        courts,
        login,
        logout,
        addBooking,
        cancelBooking,
        addInventoryItem,
        updateInventoryStock,
        updateProfile,
        addActivity,
        addCourt,
        updateCourt,
        deleteCourt,
      }}
    >
      {children}
    </SigmaContext.Provider>
  );
}

export function useSigma() {
  const context = useContext(SigmaContext);
  if (context === undefined) {
    throw new Error("useSigma must be used within a SigmaProvider");
  }
  return context;
}
