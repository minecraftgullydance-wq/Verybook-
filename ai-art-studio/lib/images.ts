import { Directory, File, Paths } from 'expo-file-system';
import { Image, Platform } from 'react-native';
import type { InlineImage } from './gemini';
import { getJSON, setJSON } from './storage';

/** Un'immagine in lavorazione: URI visualizzabile + dati base64 da inviare all'AI. */
export type WorkImage = InlineImage & { uri: string; width: number; height: number };

function ext(mime: string) {
  return mime.includes('jpeg') || mime.includes('jpg') ? 'jpg' : mime.includes('webp') ? 'webp' : 'png';
}

export function getSize(uri: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) =>
    Image.getSize(
      uri,
      (width, height) => resolve({ width, height }),
      () => resolve({ width: 0, height: 0 }),
    ),
  );
}

function workDir(name: string) {
  const dir = new Directory(Paths.document, name);
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
}

/** Scrive i dati base64 su disco (o restituisce un data URI sul web). */
export async function materialize(img: InlineImage, folder = 'work'): Promise<WorkImage> {
  let uri: string;
  if (Platform.OS === 'web') {
    uri = `data:${img.mimeType};base64,${img.data}`;
  } else {
    const file = new File(workDir(folder), `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext(img.mimeType)}`);
    await file.write(img.data, { encoding: 'base64' });
    uri = file.uri;
  }
  const { width, height } = await getSize(uri);
  return { ...img, uri, width, height };
}

// ---------------- Galleria delle creazioni ----------------

export type Creation = {
  id: string;
  uri: string;
  mimeType: string;
  width: number;
  height: number;
  title: string;
  createdAt: number;
  favorite?: boolean;
};

const GALLERY = 'gallery';

export async function listCreations(): Promise<Creation[]> {
  return getJSON<Creation[]>(GALLERY, []);
}

export async function addCreation(img: WorkImage, title: string): Promise<Creation> {
  const saved = Platform.OS === 'web' ? img : await materialize(img, 'creations');
  const c: Creation = {
    id: `${Date.now()}`,
    uri: saved.uri,
    mimeType: img.mimeType,
    width: saved.width || img.width,
    height: saved.height || img.height,
    title,
    createdAt: Date.now(),
  };
  const all = await listCreations();
  await setJSON(GALLERY, [c, ...all]);
  return c;
}

export async function updateCreation(id: string, patch: Partial<Creation>) {
  const all = await listCreations();
  await setJSON(
    GALLERY,
    all.map((c) => (c.id === id ? { ...c, ...patch } : c)),
  );
}

export async function deleteCreation(id: string) {
  const all = await listCreations();
  const c = all.find((x) => x.id === id);
  if (c && Platform.OS !== 'web') {
    try {
      const f = new File(c.uri);
      if (f.exists) f.delete();
    } catch {
      /* già rimosso */
    }
  }
  await setJSON(
    GALLERY,
    all.filter((x) => x.id !== id),
  );
}

/** Ricarica i dati base64 di una creazione per poterla rimodificare. */
export async function loadCreation(c: Creation): Promise<WorkImage> {
  if (c.uri.startsWith('data:')) {
    return { uri: c.uri, mimeType: c.mimeType, data: c.uri.split(',')[1] ?? '', width: c.width, height: c.height };
  }
  const data = await new File(c.uri).base64();
  return { uri: c.uri, mimeType: c.mimeType, data, width: c.width, height: c.height };
}

/** Passaggio di un'immagine tra schermate senza metterla nei parametri di navigazione. */
let pending: WorkImage | null = null;
export function setPendingImage(img: WorkImage | null) {
  pending = img;
}
export function takePendingImage(): WorkImage | null {
  const p = pending;
  pending = null;
  return p;
}
