import * as Crypto from 'expo-crypto';
import { getJSON, removeKey, setJSON } from './storage';

export type User = {
  id: string;
  name: string;
  email: string;
  provider: 'google' | 'apple' | 'email';
  avatar?: string;
};

type LocalAccount = { name: string; salt: string; hash: string };

async function hash(password: string, salt: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}

export async function getCurrentUser(): Promise<User | null> {
  return getJSON<User | null>('user', null);
}

export async function setCurrentUser(u: User): Promise<void> {
  await setJSON('user', u);
}

export async function signOut(): Promise<void> {
  await removeKey('user');
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Account email locale: le credenziali sono salvate (con hash + salt) solo su questo dispositivo.
 * Per sincronizzare gli account tra dispositivi servirebbe un backend (es. Firebase Auth / Supabase).
 */
export async function registerEmail(name: string, email: string, password: string): Promise<User> {
  email = email.trim().toLowerCase();
  if (!name.trim()) throw new Error('Inserisci il tuo nome.');
  if (!EMAIL_RE.test(email)) throw new Error('Email non valida.');
  if (password.length < 6) throw new Error('La password deve avere almeno 6 caratteri.');
  const accounts = await getJSON<Record<string, LocalAccount>>('accounts', {});
  if (accounts[email]) throw new Error('Esiste già un account con questa email. Accedi.');
  const salt = Crypto.randomUUID();
  accounts[email] = { name: name.trim(), salt, hash: await hash(password, salt) };
  await setJSON('accounts', accounts);
  const user: User = { id: `email:${email}`, name: name.trim(), email, provider: 'email' };
  await setCurrentUser(user);
  return user;
}

export async function loginEmail(email: string, password: string): Promise<User> {
  email = email.trim().toLowerCase();
  const accounts = await getJSON<Record<string, LocalAccount>>('accounts', {});
  const acc = accounts[email];
  if (!acc || (await hash(password, acc.salt)) !== acc.hash) throw new Error('Email o password errati.');
  const user: User = { id: `email:${email}`, name: acc.name, email, provider: 'email' };
  await setCurrentUser(user);
  return user;
}

export async function fetchGoogleProfile(accessToken: string): Promise<User> {
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error('Impossibile leggere il profilo Google.');
  const p = await res.json();
  return { id: `google:${p.sub}`, name: p.name ?? p.email, email: p.email ?? '', provider: 'google', avatar: p.picture };
}
