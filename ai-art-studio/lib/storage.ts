import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * La chiave Gemini resta SOLO sul dispositivo: Keychain (iOS) / Keystore (Android).
 * Sul web (solo per sviluppo) ricade su AsyncStorage/localStorage.
 */
const KEY_API = 'gemini_api_key';

export async function getApiKey(): Promise<string | null> {
  if (Platform.OS === 'web') return AsyncStorage.getItem(KEY_API);
  return SecureStore.getItemAsync(KEY_API);
}

export async function setApiKey(value: string): Promise<void> {
  if (Platform.OS === 'web') return AsyncStorage.setItem(KEY_API, value);
  await SecureStore.setItemAsync(KEY_API, value);
}

export async function deleteApiKey(): Promise<void> {
  if (Platform.OS === 'web') return AsyncStorage.removeItem(KEY_API);
  await SecureStore.deleteItemAsync(KEY_API);
}

export async function getJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function setJSON(key: string, value: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function removeKey(key: string): Promise<void> {
  await AsyncStorage.removeItem(key);
}

export type Settings = {
  /** Modello immagine "veloce" (editing, anteprime, live). */
  fastImageModel: string;
  /** Modello immagine "pro" (upscaling 2K/4K, render finali). */
  proImageModel: string;
  /** Modello testo/visione (migliora prompt, controllo anatomia). */
  textModel: string;
  /** Usa sempre il modello Pro per gli export finali. */
  preferPro: boolean;
  /** Dopo ogni generazione l'AI controlla mani/volti/anatomia e corregge in automatico. */
  anatomyGuard: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  fastImageModel: 'gemini-2.5-flash-image',
  proImageModel: 'gemini-3-pro-image-preview',
  textModel: 'gemini-2.5-flash',
  preferPro: true,
  anatomyGuard: true,
};

export async function getSettings(): Promise<Settings> {
  const s = await getJSON<Partial<Settings>>('settings', {});
  return { ...DEFAULT_SETTINGS, ...s };
}

export async function saveSettings(s: Settings): Promise<void> {
  await setJSON('settings', s);
}
