/** @module utils/authStorage.test — Unit tests for client signup, login, hashing, and guest sessions. */
import { describe, expect, it } from 'vitest';
import {
  AUTH_SESSION_STORAGE_KEY,
  AUTH_USERS_STORAGE_KEY,
  StorageLike,
  createGuestSession,
  getActiveSession,
  getFirstName,
  getStoredUsers,
  loginUser,
  logoutSession,
  registerUser,
  validateEmail,
} from './authStorage';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
    removeItem(key: string) {
      map.delete(key);
    },
  };
}

describe('authStorage', () => {
  it('validateEmail accepts valid addresses and rejects malformed strings', () => {
    expect(validateEmail('aarav@example.in')).toBe(true);
    expect(validateEmail('  Priya.Sharma@hospital.org ')).toBe(true);
    expect(validateEmail('not-an-email')).toBe(false);
    expect(validateEmail('user@domain')).toBe(false);
  });

  it('registerUser validates fields, prevents duplicate emails, hashes passwords, and saves active session', () => {
    const storage = createMemoryStorage();

    const badName = registerUser(
      {
        name: 'A',
        email: 'a@b.com',
        password: 'password1',
        defaultCityId: 'delhi',
        defaultProfileId: 'asthma',
      },
      storage,
    );
    expect(badName).toEqual({ ok: false, error: 'invalid_name' });

    const badPassword = registerUser(
      {
        name: 'Aarav',
        email: 'aarav@example.in',
        password: '123',
        defaultCityId: 'delhi',
        defaultProfileId: 'asthma',
      },
      storage,
    );
    expect(badPassword).toEqual({ ok: false, error: 'invalid_password' });

    const okRes = registerUser(
      {
        name: 'Aarav Mehta',
        email: 'Aarav@Example.in',
        password: 'password123',
        defaultCityId: 'mumbai',
        defaultProfileId: 'senior',
      },
      storage,
    );
    expect(okRes.ok).toBe(true);
    if (okRes.ok) {
      expect(okRes.session.name).toBe('Aarav Mehta');
      expect(okRes.session.defaultCityId).toBe('mumbai');
      expect(okRes.session.defaultProfileId).toBe('senior');
      expect(okRes.session.isGuest).toBe(false);
    }

    const users = getStoredUsers(storage);
    expect(users).toHaveLength(1);
    expect(users[0].passwordHash).not.toBe('password123');

    const duplicate = registerUser(
      {
        name: 'Other',
        email: 'aarav@example.in',
        password: 'password999',
        defaultCityId: 'pune',
        defaultProfileId: 'adult',
      },
      storage,
    );
    expect(duplicate).toEqual({ ok: false, error: 'email_exists' });
  });

  it('loginUser authenticates registered user, restores city/profile, and logout clears session', () => {
    const storage = createMemoryStorage();
    registerUser(
      {
        name: 'Meera Kulkarni',
        email: 'meera@pune.in',
        password: 'strongpass',
        defaultCityId: 'pune',
        defaultProfileId: 'pregnant',
      },
      storage,
    );

    logoutSession(storage);
    expect(getActiveSession(storage)).toBeNull();

    const wrongPass = loginUser(
      { email: 'meera@pune.in', password: 'wrongpassword' },
      storage,
    );
    expect(wrongPass).toEqual({ ok: false, error: 'invalid_credentials' });

    const loginOk = loginUser(
      { email: 'MEERA@pune.in', password: 'strongpass' },
      storage,
    );
    expect(loginOk.ok).toBe(true);
    if (loginOk.ok) {
      expect(loginOk.session.defaultCityId).toBe('pune');
      expect(loginOk.session.defaultProfileId).toBe('pregnant');
    }
    expect(getActiveSession(storage)?.name).toBe('Meera Kulkarni');
  });

  it('createGuestSession persists demo guest session and getFirstName extracts display name', () => {
    const storage = createMemoryStorage();
    const guest = createGuestSession('delhi', 'asthma', 'Guest', storage);
    expect(guest.isGuest).toBe(true);
    expect(getActiveSession(storage)?.isGuest).toBe(true);
    expect(getFirstName('Aarav Mehta')).toBe('Aarav');
    expect(getFirstName('   ')).toBe('');
  });

  it('recovers gracefully from malformed JSON, non-array users, and partial session objects', () => {
    const storage = createMemoryStorage();

    // Malformed JSON
    storage.setItem(AUTH_USERS_STORAGE_KEY, '{corrupt-json');
    storage.setItem(AUTH_SESSION_STORAGE_KEY, '{corrupt-json');
    expect(getStoredUsers(storage)).toEqual([]);
    expect(getActiveSession(storage)).toBeNull();

    // Wrong container shape or invalid entries
    storage.setItem(AUTH_USERS_STORAGE_KEY, JSON.stringify({ notAnArray: true }));
    expect(getStoredUsers(storage)).toEqual([]);

    storage.setItem(
      AUTH_USERS_STORAGE_KEY,
      JSON.stringify([
        { bad: 'record' },
        {
          id: 'u-1',
          name: 'Valid User',
          email: 'valid@example.in',
          passwordHash: 'deadbeef12345678',
          defaultCityId: 'delhi',
          defaultProfileId: 'adult',
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ]),
    );
    expect(getStoredUsers(storage)).toHaveLength(1);
    expect(getStoredUsers(storage)[0].email).toBe('valid@example.in');

    // Partial session missing userId
    storage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify({ name: 'Incomplete' }));
    expect(getActiveSession(storage)).toBeNull();
  });
});
