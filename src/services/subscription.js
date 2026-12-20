// Subscription / plan status service
// Checks if user has an active paid plan.
// Uses localStorage cache + Firestore profile check.

import { auth } from "./firebase.js";
import { API_BASE_URL } from "./config.js";

const CACHE_KEY = "aurevo_subscription";
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export function getCachedSubscription() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (Date.now() - data.cachedAt > CACHE_TTL) return null;
    return data;
  } catch {
    return null;
  }
}

export async function fetchSubscription() {
  const cached = getCachedSubscription();
  if (cached) return cached;

  try {
    const token = await auth.currentUser?.getIdToken();
    if (!token) return { active: false, plan: null };

    const res = await fetch(`${API_BASE_URL}/api/v1/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return { active: false, plan: null };

    const profile = await res.json();
    const active = Boolean(
      profile?.subscriptionExpiresAt && profile.subscriptionExpiresAt > Date.now()
    );
    const sub = {
      active,
      plan: active ? profile.subscriptionPlan : null,
      expiresAt: profile?.subscriptionExpiresAt || null,
      cachedAt: Date.now(),
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(sub));
    return sub;
  } catch {
    return { active: false, plan: null };
  }
}

export function isPaidUser() {
  const sub = getCachedSubscription();
  return Boolean(sub?.active);
}

export function clearSubscriptionCache() {
  localStorage.removeItem(CACHE_KEY);
    }
