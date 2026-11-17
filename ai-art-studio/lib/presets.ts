import type { AspectRatio } from './gemini';

export type Tool = {
  id: string;
  label: string;
  icon: string;
  /** Prompt inviato al modello. `{input}` viene sostituito con il testo dell'utente. */
  prompt: string;
  /** Se presente, chiede un testo all'utente prima di applicare lo strumento. */
  ask?: { title: string; placeholder: string };
  /** Usa il modello Pro (più qualità, più lento). */
  pro?: boolean;
};

export type Category = { id: string; label: string; icon: string; tools: Tool[] };

const KEEP = 'Keep everything else in the image exactly the same: composition, framing, people, identity and faces.';

export const CATEGORIES: Category[] = [
  {
    id: 'fix',
    label: 'Ritocco',
    icon: '🪄',
    tools: [
      {
        id: 'erase',
        label: 'Cancella oggetto',
        icon: '🧽',
        ask: { title: 'Cosa vuoi cancellare?', placeholder: 'es. il palo della luce a destra, la persona sullo sfondo' },
        prompt: `Remove {input} from the photo completely. Reconstruct the area behind it seamlessly with matching texture, perspective, lighting and grain, so that nobody could tell something was removed. ${KEEP}`,
      },
      {
        id: 'enhance',
        label: 'Migliora qualità',
        icon: '✨',
        pro: true,
        prompt: `Professionally enhance this photo: remove noise and compression artifacts, recover fine detail and sharpness, correct white balance and exposure, improve dynamic range, natural skin retouching that keeps pores and texture. Do not change content. ${KEEP}`,
      },
      {
        id: 'restore',
        label: 'Restaura foto antica',
        icon: '🧓',
        pro: true,
        prompt: `Restore this old photograph: remove scratches, dust, tears, stains, creases and fading, rebuild missing parts, sharpen faces with natural detail, keep the original identity of each person exactly. Keep it looking authentic. ${KEEP}`,
      },
      {
        id: 'colorize',
        label: 'Colora B/N',
        icon: '🎨',
        pro: true,
        prompt: `Colorize this black and white photograph with historically accurate, natural and realistic colors: realistic skin tones, fabrics, sky and vegetation. ${KEEP}`,
      },
      {
        id: 'modernize',
        label: 'Rendi nuova',
        icon: '📸',
        pro: true,
        prompt: `Transform this old photo so it looks like it was taken today with a modern full-frame camera and 50mm lens: full color, high resolution, crisp detail, modern color grading, natural depth of field. Keep the same people, identity, pose and scene.`,
      },
      {
        id: 'anatomy',
        label: 'Correggi mani e volti',
        icon: '🖐️',
        pro: true,
        prompt: `Carefully fix every anatomical defect: make every hand have exactly five natural fingers with correct joints, fix deformed faces, eyes, teeth, ears and limbs. Change nothing else. ${KEEP}`,
      },
      {
        id: 'nobg',
        label: 'Rimuovi sfondo',
        icon: '✂️',
        prompt: 'Remove the background completely and place the main subject on a clean pure white seamless studio background with a soft natural contact shadow. Keep the subject exactly identical with clean precise edges, including hair.',
      },
      {
        id: 'portrait',
        label: 'Ritratto pro',
        icon: '👤',
        pro: true,
        prompt: `Turn this into a professional portrait: flattering soft key light, subtle rim light, natural skin retouch keeping pores, sharp eyes with catchlights, pleasing background bokeh. Same person, same identity.`,
      },
    ],
  },
  {
    id: 'art',
    label: 'Quadri',
    icon: '🖼️',
    tools: [
      { id: 'oil', label: 'Olio su tela', icon: '🖌️', pro: true, prompt: 'Repaint this image as a museum-quality classical oil painting on canvas with visible impasto brushstrokes, rich glazing, chiaroscuro lighting and canvas texture. Keep composition and subjects recognisable.' },
      { id: 'watercolor', label: 'Acquerello', icon: '💧', prompt: 'Repaint this image as a delicate fine-art watercolor painting on cold-press paper, with soft wet-on-wet blooms, granulation, white paper highlights and loose elegant edges. Keep composition.' },
      { id: 'impressionism', label: 'Impressionismo', icon: '🌻', prompt: 'Repaint this image in the style of late 19th century French Impressionism: broken vibrant brushstrokes, dappled outdoor light, luminous color. Keep composition and subjects.' },
      { id: 'renaissance', label: 'Rinascimento', icon: '🏛️', pro: true, prompt: 'Transform this image into an Italian High Renaissance painting: sfumato, balanced composition, oil glazes, warm earthy palette, aged varnish and fine craquelure. Keep the people recognisable.' },
      { id: 'popart', label: 'Pop Art', icon: '🥫', prompt: 'Transform this image into bold 1960s pop art: flat saturated colors, thick black outlines, Ben-Day halftone dots, graphic composition.' },
      { id: 'cubism', label: 'Cubismo', icon: '🔷', prompt: 'Reinterpret this image as an analytic cubist painting with fragmented geometric planes, multiple viewpoints and a muted ochre and grey palette.' },
      { id: 'ukiyoe', label: 'Ukiyo-e', icon: '🌊', prompt: 'Transform this image into a traditional Japanese ukiyo-e woodblock print: flat color areas, elegant outlines, washi paper texture, Prussian blue tones.' },
      { id: 'charcoal', label: 'Carboncino', icon: '✏️', prompt: 'Redraw this image as a masterful charcoal and graphite drawing on textured paper with expressive hatching, smudged shadows and precise anatomy.' },
      { id: 'mosaic', label: 'Mosaico', icon: '🧩', prompt: 'Recreate this image as an ancient Roman mosaic made of small stone and glass tesserae with visible grout lines.' },
      { id: 'stained', label: 'Vetrata', icon: '⛪', prompt: 'Recreate this image as a gothic stained glass window with lead lines, glowing translucent colored glass and light passing through.' },
      { id: 'anime', label: 'Animazione', icon: '🎬', prompt: 'Redraw this image as a high quality hand-painted anime film frame: clean line art, cel shading, painterly background, cinematic lighting. Keep the same people.' },
      { id: 'clay', label: '3D argilla', icon: '🧸', prompt: 'Transform this image into a charming 3D claymation scene with handmade clay textures, fingerprints, soft studio lighting and tilt-shift depth of field.' },
    ],
  },
  {
    id: 'poster',
    label: 'Poster',
    icon: '📜',
    tools: [
      { id: 'movie', label: 'Locandina film', icon: '🎞️', pro: true, ask: { title: 'Titolo del poster', placeholder: 'es. L\'ULTIMA ESTATE' }, prompt: 'Turn this image into a dramatic cinematic movie poster with professional color grading, atmospheric lighting and the title "{input}" in elegant, perfectly spelled typography at the bottom, plus small credits block.' },
      { id: 'vintage-travel', label: 'Poster viaggio vintage', icon: '🧳', ask: { title: 'Testo del poster', placeholder: 'es. VISIT ROMA' }, prompt: 'Transform this image into a 1930s art deco travel poster with flat lithographic colors, bold geometric shapes, aged paper and the text "{input}" in perfectly spelled art deco lettering.' },
      { id: 'minimal', label: 'Minimal', icon: '◻️', prompt: 'Turn this image into a minimalist Scandinavian art print poster: simplified shapes, muted palette, generous negative space, subtle paper texture.' },
      { id: 'concert', label: 'Concerto', icon: '🎸', ask: { title: 'Nome evento', placeholder: 'es. ROCK NIGHT 2026' }, prompt: 'Turn this image into a gig poster in screen-print style with bold duotone colors, halftone grain and the text "{input}" in perfectly spelled hand-drawn lettering.' },
      { id: 'swiss', label: 'Grafica svizzera', icon: '🇨🇭', prompt: 'Transform this image into an International Typographic Style (Swiss) poster: strict grid, bold sans-serif accents, photographic cut-out, red and black palette.' },
    ],
  },
  {
    id: 'time',
    label: 'Epoche',
    icon: '⏳',
    tools: [
      { id: 'daguerreotype', label: 'Dagherrotipo 1850', icon: '🪞', prompt: 'Make this look like an authentic 1850s daguerreotype: silvery monochrome, mirror-like sheen, soft vignetting, tarnished edges. Keep the people identical.' },
      { id: 'sepia', label: 'Foto antica 1900', icon: '📜', prompt: 'Make this look like a genuine early 1900s sepia albumen print with paper texture, slight fading, soft focus and worn borders. Keep the people identical.' },
      { id: '70s', label: 'Polaroid anni 70', icon: '🟫', prompt: 'Make this look like a 1970s instant film photo: warm faded colors, soft contrast, light leaks and the white instant-film frame. Keep the people identical.' },
      { id: '90s', label: 'Pellicola anni 90', icon: '📼', prompt: 'Make this look like a 1990s 35mm consumer film snapshot with direct flash, film grain and slightly saturated colors. Keep the people identical.' },
      { id: 'future', label: 'Futuro 2080', icon: '🚀', pro: true, prompt: 'Reimagine this scene in the year 2080 with believable futuristic architecture, clothing and technology, photorealistic. Keep the same people and composition.' },
    ],
  },
  {
    id: 'light',
    label: 'Luce & Render',
    icon: '💡',
    tools: [
      { id: 'photoreal', label: 'Render fotorealistico', icon: '🌐', pro: true, prompt: 'Re-render this image as an ultra photorealistic physically based render: global illumination, accurate soft shadows and ambient occlusion, realistic materials (subsurface scattering on skin, specular highlights, roughness), optimized high-resolution textures, 8K detail. Keep composition and identity.' },
      { id: 'golden', label: 'Ora d\'oro', icon: '🌅', prompt: 'Relight this scene with warm low golden hour sunlight from the side, long soft shadows, glowing rim light and warm atmospheric haze. Shadows must be physically consistent. Keep everything else identical.' },
      { id: 'studio', label: 'Luce da studio', icon: '🔦', prompt: 'Relight this as a professional studio photo: large softbox key light at 45 degrees, fill light, hair light, controlled shadows and clean highlights. Keep everything else identical.' },
      { id: 'cinematic', label: 'Cinematografico', icon: '🎥', prompt: 'Relight and grade this image like a blockbuster film still: motivated practical lights, teal and orange grading, volumetric light, anamorphic feel. Keep everything else identical.' },
      { id: 'neon', label: 'Neon notturno', icon: '🌃', prompt: 'Relight this scene at night with colorful magenta and cyan neon lights, wet reflective surfaces and realistic light spill on skin and materials. Keep everything else identical.' },
      { id: 'night', label: 'Giorno → Notte', icon: '🌙', prompt: 'Turn this daytime scene into a realistic night scene with moonlight, warm artificial lights turned on, and correct exposure. Keep everything else identical.' },
      { id: 'custom-light', label: 'Luce personalizzata', icon: '🎛️', ask: { title: 'Descrivi la luce', placeholder: 'es. luce blu da sinistra, candela in basso' }, prompt: 'Relight the scene with this lighting setup: {input}. Make shadows, reflections and highlights physically consistent with the new light sources and update textures accordingly. Keep everything else identical.' },
    ],
  },
  {
    id: 'creative',
    label: 'Creativo',
    icon: '🌈',
    tools: [
      { id: 'bg', label: 'Cambia sfondo', icon: '🏞️', ask: { title: 'Nuovo sfondo', placeholder: 'es. una spiaggia delle Maldive al tramonto' }, prompt: 'Replace the background with {input}. Match perspective, lighting direction, color temperature and depth of field so the subject blends in perfectly. Keep the subject identical.' },
      { id: 'add', label: 'Aggiungi elemento', icon: '➕', ask: { title: 'Cosa vuoi aggiungere?', placeholder: 'es. un gatto rosso sul divano' }, prompt: 'Add {input} to the scene, perfectly integrated with matching perspective, scale, lighting, shadows and grain. Keep everything else identical.' },
      { id: 'season', label: 'Cambia stagione', icon: '❄️', ask: { title: 'Quale stagione?', placeholder: 'es. inverno con neve' }, prompt: 'Change the season of this scene to {input}, updating vegetation, ground, sky and light realistically. Keep people and composition identical.' },
      { id: 'outfit', label: 'Cambia vestiti', icon: '👗', ask: { title: 'Nuovo abbigliamento', placeholder: 'es. abito elegante blu notte' }, prompt: 'Change the clothes of the person to {input}, with realistic fabric folds and fit. Keep face, identity, pose and background identical.' },
      { id: 'expand', label: 'Espandi immagine', icon: '↔️', pro: true, prompt: 'Zoom out and extend this image beyond its borders, inventing coherent surroundings that seamlessly continue the scene with consistent perspective and lighting.' },
      { id: 'free', label: 'Comando libero', icon: '💬', ask: { title: 'Cosa vuoi fare?', placeholder: 'Scrivi qualsiasi modifica, in italiano' }, prompt: '{input}' },
    ],
  },
];

export type PrintFormat = { id: string; label: string; cm: [number, number] };

export const PRINT_FORMATS: PrintFormat[] = [
  { id: '10x15', label: '10×15 cm', cm: [10, 15] },
  { id: 'a4', label: 'A4', cm: [21, 29.7] },
  { id: 'a3', label: 'A3', cm: [29.7, 42] },
  { id: '30x40', label: '30×40 cm', cm: [30, 40] },
  { id: '50x70', label: '50×70 cm', cm: [50, 70] },
  { id: '70x100', label: '70×100 cm', cm: [70, 100] },
];

/** Pixel necessari per stampare a una certa densità (300 DPI = qualità fotografica). */
export function pixelsFor(cm: [number, number], dpi: number): [number, number] {
  return [Math.round((cm[0] / 2.54) * dpi), Math.round((cm[1] / 2.54) * dpi)];
}

/** DPI effettivi ottenuti stampando un'immagine di w×h pixel nel formato dato. */
export function effectiveDpi(w: number, h: number, cm: [number, number]): number {
  const [s, l] = [Math.min(w, h), Math.max(w, h)];
  const [cs, cl] = [Math.min(...cm), Math.max(...cm)];
  return Math.floor(Math.min(s / (cs / 2.54), l / (cl / 2.54)));
}

export const CREATE_STYLES: { id: string; label: string; suffix: string }[] = [
  { id: 'photo', label: '📷 Foto reale', suffix: 'Ultra photorealistic photograph, shot on a full-frame camera with a prime lens, natural light, sharp focus, true-to-life skin and materials.' },
  { id: 'render', label: '🌐 Render 3D', suffix: 'Photorealistic physically based 3D render, global illumination, ray-traced reflections, high resolution textures.' },
  { id: 'oil', label: '🖌️ Olio', suffix: 'Museum quality oil painting on canvas, visible brushstrokes, classical lighting.' },
  { id: 'water', label: '💧 Acquerello', suffix: 'Fine art watercolor on textured paper.' },
  { id: 'poster', label: '📜 Poster', suffix: 'Professional graphic poster design, bold composition, perfectly spelled typography.' },
  { id: 'anime', label: '🎬 Animazione', suffix: 'High quality hand-painted anime film frame.' },
  { id: 'vintage', label: '🕰️ Vintage', suffix: 'Authentic vintage film photograph with natural grain.' },
];

export const ASPECTS: AspectRatio[] = ['1:1', '3:4', '4:3', '2:3', '3:2', '9:16', '16:9'];
