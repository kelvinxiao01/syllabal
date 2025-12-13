"use client";

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useSyncExternalStore,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import { setAuthenticated, AUTH_STORAGE_KEY, USERNAME_STORAGE_KEY, getStoredUsername } from "@/lib/auth";

interface AuthContextType {
  isLoggedIn: boolean;
  username: string | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// External store subscription for auth state
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(AUTH_STORAGE_KEY) === "true";
}

function getServerSnapshot(): boolean {
  return false;
}

function getUsernameSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(USERNAME_STORAGE_KEY);
}

function getUsernameServerSnapshot(): string | null {
  return null;
}

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const pathname = usePathname();

  // Use useSyncExternalStore to properly sync with localStorage
  const isLoggedIn = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const username = useSyncExternalStore(subscribe, getUsernameSnapshot, getUsernameServerSnapshot);

  // Handle redirect for unauthenticated users
  useEffect(() => {
    if (!isLoggedIn && pathname !== "/sign-in") {
      router.push("/sign-in");
    }
  }, [isLoggedIn, pathname, router]);

  const logout = useCallback(() => {
    setAuthenticated(false);
    // Dispatch storage event manually since setAuthenticated doesn't trigger it for same-window
    window.dispatchEvent(new StorageEvent("storage", { key: AUTH_STORAGE_KEY }));
    router.push("/sign-in");
  }, [router]);

  // Don't render protected content if not authenticated
  if (!isLoggedIn && pathname !== "/sign-in") {
    return null;
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, username, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
