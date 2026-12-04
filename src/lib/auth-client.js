import { createAuthClient } from "better-auth/react";

// Requests go to the same origin (Vite proxies /api to the Express server).
export const authClient = createAuthClient({
  baseURL: window.location.origin,
});

export const SIGN_IN_REQUIRED_MESSAGE = "sign in first to go to farm dashboard";

// Remembers in this browser that the user has signed up before, so a visitor
// who is not signed in sees "Go to Dashboard" instead of the sign-up prompt.
const ACCOUNT_KEY = "studyagri:has-account";

export function hasAccountHint() {
  return localStorage.getItem(ACCOUNT_KEY) === "true";
}

export function rememberAccount() {
  localStorage.setItem(ACCOUNT_KEY, "true");
}
