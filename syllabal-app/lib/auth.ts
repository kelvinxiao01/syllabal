import { AUTH } from "./constants";

export const AUTH_STORAGE_KEY = "syllabal_auth";
export const USERNAME_STORAGE_KEY = "syllabal_username";

export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(AUTH_STORAGE_KEY) === "true";
}

export function getStoredUsername(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(USERNAME_STORAGE_KEY);
}

export function setAuthenticated(value: boolean, username?: string): void {
  if (typeof window === "undefined") return;
  if (value) {
    localStorage.setItem(AUTH_STORAGE_KEY, "true");
    if (username) {
      localStorage.setItem(USERNAME_STORAGE_KEY, username);
    }
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(USERNAME_STORAGE_KEY);
  }
}

export function validateCredentials(username: string, password: string): boolean {
  return username === AUTH.username && password === AUTH.password;
}

export function logout(): void {
  setAuthenticated(false);
}
