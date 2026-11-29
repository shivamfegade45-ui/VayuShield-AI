import test from 'node:test';
import assert from 'node:assert/strict';
import {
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

test('validateEmail accepts valid addresses and rejects malformed strings', () => {
  assert.equal(validateEmail('aarav@example.in'), true);
  assert.equal(validateEmail('  Priya.Sharma@hospital.org '), true);
  assert.equal(validateEmail('not-an-email'), false);
  assert.equal(validateEmail('user@domain'), false);
});

test('registerUser validates fields, prevents duplicate emails, hashes passwords, and saves active session', () => {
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
  assert.deepEqual(badName, { ok: false, error: 'invalid_name' });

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
  assert.deepEqual(badPassword, { ok: false, error: 'invalid_password' });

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
  assert.equal(okRes.ok, true);
  if (okRes.ok) {
    assert.equal(okRes.session.name, 'Aarav Mehta');
    assert.equal(okRes.session.defaultCityId, 'mumbai');
    assert.equal(okRes.session.defaultProfileId, 'senior');
    assert.equal(okRes.session.isGuest, false);
  }

  const users = getStoredUsers(storage);
  assert.equal(users.length, 1);
  assert.notEqual(users[0].passwordHash, 'password123');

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
  assert.deepEqual(duplicate, { ok: false, error: 'email_exists' });
});

test('loginUser authenticates registered user, restores city/profile, and logout clears session', () => {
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
  assert.equal(getActiveSession(storage), null);

  const wrongPass = loginUser(
    { email: 'meera@pune.in', password: 'wrongpassword' },
    storage,
  );
  assert.deepEqual(wrongPass, { ok: false, error: 'invalid_credentials' });

  const loginOk = loginUser(
    { email: 'MEERA@pune.in', password: 'strongpass' },
    storage,
  );
  assert.equal(loginOk.ok, true);
  if (loginOk.ok) {
    assert.equal(loginOk.session.defaultCityId, 'pune');
    assert.equal(loginOk.session.defaultProfileId, 'pregnant');
  }
  assert.equal(getActiveSession(storage)?.name, 'Meera Kulkarni');
});

test('createGuestSession persists demo guest session and getFirstName extracts display name', () => {
  const storage = createMemoryStorage();
  const guest = createGuestSession('delhi', 'asthma', 'Guest', storage);
  assert.equal(guest.isGuest, true);
  assert.equal(getActiveSession(storage)?.isGuest, true);
  assert.equal(getFirstName('Aarav Mehta'), 'Aarav');
});
