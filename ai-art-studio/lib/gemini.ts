/**
 * Client minimale per la Gemini API (Google AI Studio), chiamata direttamente
 * dal telefono con la chiave personale dell'utente. Nessun server intermedio,
 * nessun credito interno all'app: i limiti sono solo quelli dell'account Google.
 */

const BASE = 'https://generativelanguage.googleapis.com/v1beta';

export type InlineImage = { mimeType: string; data: string };

export type AspectRatio = '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '4:5' | '5:4' | '9:16' | '16:9' | '21:9';
export type ImageSize = '1K' | '2K' | '4K';

/**
 * Regole di qualità aggiunte a OGNI richiesta di immagine.
 * Riducono drasticamente i difetti tipici (mani a 4/6 dita, arti extra, volti deformati),
 * anche se nessun modello generativo può garantirlo al 100%: per questo esiste
 * anche il "Guardiano anatomico" che controlla e corregge il risultato.
 */
export const QUALITY_RULES = `
STRICT QUALITY REQUIREMENTS (always apply):
- Anatomically correct humans and animals: exactly five fingers per hand with natural joints and proportions, two arms, two legs, correct number of limbs, natural hand poses, symmetrical and natural faces, correct eyes (matching iris and pupil direction), natural teeth, realistic ears, correct body proportions.
- No extra, missing, fused or duplicated fingers, limbs, eyes or facial features. No distorted or melted shapes.
- Photorealistic, physically plausible lighting and shadows, consistent light direction, accurate reflections, realistic skin texture with pores, natural hair strands, crisp fine details, high micro-contrast, no plastic look.
- No artifacts, no blur, no noise, no compression blocks, no watermarks, no garbled or invented text unless text is explicitly requested.
- Preserve the identity, facial features and expression of real people in the source image unless explicitly asked to change them.
`.trim();

export class GeminiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function friendly(status: number, raw: string): string {
  if (status === 400 && /API key not valid|API_KEY_INVALID/i.test(raw)) return 'Chiave API non valida. Controllala in Impostazioni.';
  if (status === 403) return 'Accesso negato: la chiave non ha i permessi per questo modello o l\'API Gemini non è abilitata nel progetto.';
  if (status === 404) return 'Modello non trovato. Scegli un altro modello in Impostazioni → Modelli.';
  if (status === 429) return 'Limite di richieste del tuo account Google raggiunto. Riprova tra poco o attiva la fatturazione su Google AI Studio.';
  if (status >= 500) return 'Il servizio Gemini è momentaneamente sovraccarico. Riprova.';
  return raw || `Errore ${status}`;
}

async function call(key: string, path: string, body?: unknown): Promise<any> {
  const res = await fetch(`${BASE}/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* risposta non JSON */
  }
  if (!res.ok) {
    const raw = json?.error?.message ?? text;
    throw new GeminiError(friendly(res.status, raw), res.status);
  }
  return json;
}

export type ModelInfo = { name: string; displayName: string; methods: string[] };

/** Valida la chiave e restituisce i modelli disponibili per quell'account. */
export async function listModels(key: string): Promise<ModelInfo[]> {
  const out: ModelInfo[] = [];
  let pageToken = '';
  for (let i = 0; i < 5; i++) {
    const json = await call(key, `models?pageSize=200${pageToken ? `&pageToken=${pageToken}` : ''}`);
    for (const m of json?.models ?? []) {
      out.push({
        name: String(m.name).replace(/^models\//, ''),
        displayName: m.displayName ?? m.name,
        methods: m.supportedGenerationMethods ?? [],
      });
    }
    pageToken = json?.nextPageToken ?? '';
    if (!pageToken) break;
  }
  return out;
}

export function imageModels(models: ModelInfo[]) {
  return models.filter((m) => /image/i.test(m.name) && m.methods.includes('generateContent') && !/imagen/i.test(m.name));
}

export function textModels(models: ModelInfo[]) {
  return models.filter(
    (m) => /^gemini/i.test(m.name) && !/image|tts|audio|embedding|live/i.test(m.name) && m.methods.includes('generateContent'),
  );
}

export type ImageRequest = {
  key: string;
  model: string;
  prompt: string;
  images?: InlineImage[];
  aspectRatio?: AspectRatio;
  imageSize?: ImageSize;
  /** Disattiva le regole di qualità (non consigliato). */
  raw?: boolean;
};

export type ImageResult = { image: InlineImage; text: string };

export async function generateImage(req: ImageRequest): Promise<ImageResult> {
  const parts: any[] = [];
  for (const img of req.images ?? []) parts.push({ inline_data: { mime_type: img.mimeType, data: img.data } });
  parts.push({ text: req.raw ? req.prompt : `${req.prompt}\n\n${QUALITY_RULES}` });

  const imageConfig: Record<string, string> = {};
  if (req.aspectRatio) imageConfig.aspectRatio = req.aspectRatio;
  if (req.imageSize) imageConfig.imageSize = req.imageSize;

  const body = (withConfig: boolean) => ({
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseModalities: ['TEXT', 'IMAGE'],
      ...(withConfig && Object.keys(imageConfig).length ? { imageConfig } : {}),
    },
  });

  let json: any;
  try {
    json = await call(req.key, `models/${req.model}:generateContent`, body(true));
  } catch (e) {
    // Alcuni modelli non accettano imageSize/aspectRatio: riprova senza.
    if (e instanceof GeminiError && e.status === 400 && Object.keys(imageConfig).length) {
      json = await call(req.key, `models/${req.model}:generateContent`, body(false));
    } else throw e;
  }

  const cand = json?.candidates?.[0];
  const outParts: any[] = cand?.content?.parts ?? [];
  let image: InlineImage | null = null;
  let text = '';
  for (const p of outParts) {
    const d = p.inlineData ?? p.inline_data;
    if (d?.data && !p.thought) image = { mimeType: d.mimeType ?? d.mime_type ?? 'image/png', data: d.data };
    else if (p.text && !p.thought) text += p.text;
  }
  if (!image) {
    const reason = cand?.finishReason ?? json?.promptFeedback?.blockReason;
    if (reason && /SAFETY|PROHIBITED|BLOCK/i.test(reason))
      throw new GeminiError('La richiesta è stata bloccata dai filtri di sicurezza di Google. Prova a riformularla.', 400);
    throw new GeminiError(text || 'Il modello non ha restituito un\'immagine. Riprova o riformula la richiesta.', 500);
  }
  return { image, text };
}

export async function generateText(opts: {
  key: string;
  model: string;
  prompt: string;
  images?: InlineImage[];
  json?: boolean;
}): Promise<string> {
  const parts: any[] = [];
  for (const img of opts.images ?? []) parts.push({ inline_data: { mime_type: img.mimeType, data: img.data } });
  parts.push({ text: opts.prompt });
  const json = await call(opts.key, `models/${opts.model}:generateContent`, {
    contents: [{ role: 'user', parts }],
    generationConfig: opts.json ? { responseMimeType: 'application/json' } : undefined,
  });
  return (json?.candidates?.[0]?.content?.parts ?? [])
    .filter((p: any) => p.text && !p.thought)
    .map((p: any) => p.text)
    .join('');
}

/** Riscrive un'idea in italiano in un prompt dettagliato e professionale (in inglese, più preciso per il modello). */
export async function enhancePrompt(key: string, model: string, idea: string, forEdit: boolean): Promise<string> {
  return (
    await generateText({
      key,
      model,
      prompt: `You are an expert prompt engineer for photorealistic image ${forEdit ? 'editing' : 'generation'} models.
Rewrite the user's idea (it may be in Italian) into ONE detailed English prompt: subject, composition, lens/camera, lighting setup and direction, materials and textures, color palette, mood, level of detail.
${forEdit ? 'It is an edit instruction for an existing photo: say precisely what to change and explicitly what must stay unchanged.' : ''}
Return ONLY the prompt text, no quotes, no preamble.

User idea: ${idea}`,
    })
  ).trim();
}

export type AnatomyReport = { ok: boolean; issues: string[]; fix: string };

/** Il "Guardiano anatomico": un modello di visione ispeziona l'immagine e propone una correzione mirata. */
export async function inspectAnatomy(key: string, model: string, image: InlineImage): Promise<AnatomyReport> {
  const raw = await generateText({
    key,
    model,
    images: [image],
    json: true,
    prompt: `Inspect this image like a strict art director. Look ONLY for objective defects: wrong number of fingers, fused/extra/missing fingers or limbs, deformed hands, asymmetric or melted faces, wrong eyes, broken teeth, impossible joints, duplicated body parts, garbled text, obvious AI artifacts.
Respond with JSON: {"ok": boolean, "issues": string[] (in Italian, short), "fix": string (an English edit instruction that fixes ONLY those defects and keeps everything else identical; empty if ok)}.
If there are no people/animals and no artifacts, return ok=true.`,
  });
  try {
    const j = JSON.parse(raw);
    return { ok: !!j.ok, issues: Array.isArray(j.issues) ? j.issues : [], fix: String(j.fix ?? '') };
  } catch {
    return { ok: true, issues: [], fix: '' };
  }
}
