/** @module utils/authStorage — Client-side authentication, salted credential hashing, and guarded localStorage sessions. */
import { INPUT_LIMITS, STORAGE_KEYS } from '../constants/config';
import {
  AuthErrorCode,
  AuthSession,
  CityId,
  FamilyProfileId,
  StoredUserAccount,
} from '../types/vayu';
import { safeJsonParse, sanitizeTextInput } from './security';

export const AUTH_USERS_STORAGE_KEY = STORAGE_KEYS.authUsers;
export const AUTH_SESSION_STORAGE_KEY = STORAGE_KEYS.authSession;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  defaultCityId: CityId;
  defaultProfileId: FamilyProfileId;
}

export interface LoginInput {
  email: string;
  password: string;
}

export type AuthActionResult =
  | { ok: true; session: AuthSession }
  | { ok: false; error: AuthErrorCode };

function resolveStorage(storage?: StorageLike): StorageLike | null {
  if (storage) return storage;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function isStoredUserAccount(value: unknown): value is StoredUserAccount {
  if (!value || typeof value !== 'object') return false;
  const u = value as Record<string, unknown>;
  return (
    typeof u.id === 'string' &&
    typeof u.email === 'string' &&
    typeof u.passwordHash === 'string' &&
    typeof u.name === 'string'
  );
}

function isStoredUserList(value: unknown): value is StoredUserAccount[] {
  return Array.isArray(value);
}

function isAuthSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== 'object') return false;
  const s = value as Record<string, unknown>;
  return typeof s.name === 'string' && typeof s.userId === 'string';
}

/** Trims whitespace and normalizes an email address to lowercase. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Validates basic RFC-style email formatting (`local@domain.tld`). */
export function validateEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized);
}

/**
 * Deterministic client-side salted digest so raw passwords are not stored in plaintext
 * inside localStorage while remaining dependency-free and synchronous across browsers/Node.
 */
export function hashPassword(password: string, salt: string): string {
  const input = `vayushield::${salt.trim().toLowerCase()}::${password}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + (i << 1);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

/**
 * Reads persisted demo user records from storage, recovering gracefully to `[]`
 * if storage is unavailable or contains malformed JSON.
 */
export function getStoredUsers(storage?: StorageLike): StoredUserAccount[] {
  const store = resolveStorage(storage);
  if (!store) return [];
  try {
    const raw = store.getItem(AUTH_USERS_STORAGE_KEY);
    const parsed = safeJsonParse<StoredUserAccount[]>(raw, isStoredUserList, []);
    return parsed.filter(isStoredUserAccount);
  } catch {
    return [];
  }
}

function saveStoredUsers(users: StoredUserAccount[], storage?: StorageLike): void {
  const store = resolveStorage(storage);
  if (!store) return;
  try {
    store.setItem(AUTH_USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // ignore quota/private-mode storage errors
  }
}

/**
 * Restores the active user or guest session from storage, returning `null` if missing or corrupted.
 */
export function getActiveSession(storage?: StorageLike): AuthSession | null {
  const store = resolveStorage(storage);
  if (!store) return null;
  try {
    const raw = store.getItem(AUTH_SESSION_STORAGE_KEY);
    return safeJsonParse<AuthSession | null>(raw, isAuthSession, null);
  } catch {
    return null;
  }
}

function saveActiveSession(session: AuthSession, storage?: StorageLike): void {
  const store = resolveStorage(storage);
  if (!store) return;
  try {
    store.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // ignore storage errors
  }
}

/**
 * Validates sign-up fields, prevents duplicate email registrations, hashes the
 * password with email-scoped salt, and activates the new user's session.
 */
export function registerUser(
  input: RegisterInput,
  storage?: StorageLike,
): AuthActionResult {
  const cleanName = sanitizeTextInput(input.name, INPUT_LIMITS.maxNameLength);
  const cleanEmail = normalizeEmail(input.email);

  if (cleanName.length < 2) {
    return { ok: false, error: 'invalid_name' };
  }
  if (!validateEmail(cleanEmail)) {
    return { ok: false, error: 'invalid_email' };
  }
  if (input.password.length < 6) {
    return { ok: false, error: 'invalid_password' };
  }

  const users = getStoredUsers(storage);
  if (users.some((u) => normalizeEmail(u.email) === cleanEmail)) {
    return { ok: false, error: 'email_exists' };
  }

  const newUser: StoredUserAccount = {
    id: `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    email: cleanEmail,
    passwordHash: hashPassword(input.password, cleanEmail),
    defaultCityId: input.defaultCityId,
    defaultProfileId: input.defaultProfileId,
    createdAt: new Date().toISOString(),
  };

  saveStoredUsers([...users, newUser], storage);

  const session: AuthSession = {
    userId: newUser.id,
    name: newUser.name,
    email: newUser.email,
    defaultCityId: newUser.defaultCityId,
    defaultProfileId: newUser.defaultProfileId,
    isGuest: false,
    loggedInAt: new Date().toISOString(),
  };

  saveActiveSession(session, storage);
  return { ok: true, session };
}

/**
 * Authenticates an existing account by email and salted password hash and stores
 * the active session with saved city and family profile defaults.
 */
export function loginUser(
  input: LoginInput,
  storage?: StorageLike,
): AuthActionResult {
  const cleanEmail = normalizeEmail(input.email);
  if (!validateEmail(cleanEmail)) {
    return { ok: false, error: 'invalid_email' };
  }
  if (input.password.length < 6) {
    return { ok: false, error: 'invalid_password' };
  }

  const users = getStoredUsers(storage);
  const matched = users.find((u) => normalizeEmail(u.email) === cleanEmail);
  if (!matched || matched.passwordHash !== hashPassword(input.password, cleanEmail)) {
    return { ok: false, error: 'invalid_credentials' };
  }

  const session: AuthSession = {
    userId: matched.id,
    name: matched.name,
    email: matched.email,
    defaultCityId: matched.defaultCityId,
    defaultProfileId: matched.defaultProfileId,
    isGuest: false,
    loggedInAt: new Date().toISOString(),
  };

  saveActiveSession(session, storage);
  return { ok: true, session };
}

/** Creates and persists a 1-click Guest Demo Mode session. */
export function createGuestSession(
  defaultCityId: CityId,
  defaultProfileId: FamilyProfileId,
  guestDisplayName = 'Guest',
  storage?: StorageLike,
): AuthSession {
  const session: AuthSession = {
    userId: 'guest-demo',
    name: guestDisplayName,
    email: 'guest@vayushield.demo',
    defaultCityId,
    defaultProfileId,
    isGuest: true,
    loggedInAt: new Date().toISOString(),
  };
  saveActiveSession(session, storage);
  return session;
}

/** Clears the active user session from storage without deleting saved accounts. */
export function logoutSession(storage?: StorageLike): void {
  const store = resolveStorage(storage);
  if (!store) return;
  try {
    store.removeItem(AUTH_SESSION_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

/** Extracts the user's first name for compact header greetings. */
export function getFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return '';
  return trimmed.split(/\s+/)[0];
}
