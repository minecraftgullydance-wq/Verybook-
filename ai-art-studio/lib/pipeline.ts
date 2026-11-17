import { generateImage, inspectAnatomy, type AspectRatio, type ImageSize, type InlineImage } from './gemini';
import { materialize, type WorkImage } from './images';
import type { Settings } from './storage';

export type RunOptions = {
  apiKey: string;
  settings: Settings;
  prompt: string;
  images?: InlineImage[];
  pro?: boolean;
  aspectRatio?: AspectRatio;
  imageSize?: ImageSize;
  /** Salta il Guardiano anatomico (es. anteprime live). */
  skipGuard?: boolean;
  onStatus?: (s: string) => void;
};

export type RunResult = { image: WorkImage; notes: string[] };

/**
 * Pipeline comune: genera → (Guardiano anatomico: ispeziona e, se serve, corregge) → salva su disco.
 */
export async function runImage(o: RunOptions): Promise<RunResult> {
  const notes: string[] = [];
  const model = o.pro && o.settings.preferPro ? o.settings.proImageModel : o.settings.fastImageModel;
  o.onStatus?.('L\'AI sta lavorando…');
  let { image } = await generateImage({
    key: o.apiKey,
    model,
    prompt: o.prompt,
    images: o.images,
    aspectRatio: o.aspectRatio,
    imageSize: o.imageSize,
  });

  if (o.settings.anatomyGuard && !o.skipGuard) {
    o.onStatus?.('Guardiano anatomico: controllo mani, volti e dettagli…');
    try {
      const report = await inspectAnatomy(o.apiKey, o.settings.textModel, image);
      if (!report.ok && report.fix) {
        notes.push(`Corretti: ${report.issues.join(', ') || 'difetti anatomici'}`);
        o.onStatus?.('Correggo i difetti trovati…');
        const fixed = await generateImage({
          key: o.apiKey,
          model,
          prompt: report.fix,
          images: [image],
          imageSize: o.imageSize,
        });
        image = fixed.image;
      } else {
        notes.push('Controllo anatomico superato ✓');
      }
    } catch {
      notes.push('Controllo anatomico non disponibile per questa immagine');
    }
  }

  o.onStatus?.('Salvataggio…');
  return { image: await materialize(image), notes };
}
