import { AUTH } from "./constants";

export const AUTH_STORAGE_KEY = "syllabal_auth";

export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(AUTH_STORAGE_KEY) === "true";
}

export function setAuthenticated(value: boolean): void {
  if (typeof window === "undefined") return;
  if (value) {
    localStorage.setItem(AUTH_STORAGE_KEY, "true");
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}

export function validateCredentials(username: string, password: string): boolean {
  return username === AUTH.username && password === AUTH.password;
}

export function logout(): void {
  setAuthenticated(false);
}
