# Atelier AI 🎨

App mobile Expo (React Native) per modificare e creare immagini con l'AI di Google Gemini, usando la **chiave API personale** di ogni utente: nessun credito interno, nessun limite dell'app.

## Funzioni

- **Onboarding**: prima del login ogni utente inserisce la propria chiave Gemini; viene verificata davvero (elenco modelli) e salvata cifrata sul telefono (SecureStore).
- **Login**: Google, Apple (iOS) o email (account locale con password hash+salt).
- **Editor** (43+ strumenti, undo/redo, tieni premuto per confrontare con l'originale):
  - Ritocco: cancella oggetti, migliora qualità, restaura foto antiche, colora B/N, "rendi nuova", correggi mani e volti, rimuovi sfondo, ritratto pro.
  - Quadri: olio, acquerello, impressionismo, rinascimento, pop art, cubismo, ukiyo-e, carboncino, mosaico, vetrata, animazione, argilla 3D.
  - Poster, Epoche (dagherrotipo, sepia, polaroid, anni 90, futuro), Luce & Render (render fotorealistico PBR, ora d'oro, studio, cinematografico, neon, giorno→notte, luce personalizzata), Creativo (cambia sfondo/stagione/vestiti, aggiungi, espandi, comando libero).
  - **Stampa HD**: calcolo DPI per formato (10×15 → 70×100), upscaling AI 2K/4K, stampa diretta o PDF per la tipografia.
  - **Idee AI**: l'AI analizza la foto e propone modifiche.
- **Crea**: generazione da testo con stili, formati, 1/2/4 varianti, "Migliora prompt" e **modalità Live** (anteprima che si aggiorna mentre scrivi).
- **Guardiano anatomico**: dopo ogni immagine un modello di visione controlla dita, volti, occhi, arti e, se trova difetti, lancia una correzione automatica.
- Galleria con preferiti, condivisione, salvataggio nelle Foto.

## Avvio

```bash
cd ai-art-studio
npm install
npx expo start
```

Scansiona il QR con **Expo Go**. Se il telefono non è sulla stessa Wi-Fi: `npx expo start --tunnel`.

## Login con Google

Serve creare i Client ID OAuth su Google Cloud Console e inserirli in `app.json` → `expo.extra.googleAuth` (`iosClientId`, `androidClientId`, `webClientId`). Finché sono vuoti, il pulsante Google mostra un avviso e si può usare l'email. Il login Google e Apple funzionano in modo affidabile solo in una **development build** (`npx expo run:ios|android` o EAS), non in Expo Go.

## Limiti onesti

- L'app non ha crediti, ma Google applica le quote dell'account della chiave (piano gratuito con limite giornaliero; con fatturazione attiva su AI Studio non ci sono interruzioni).
- L'upscaling arriva fino a 4K (circa 4096 px sul lato lungo) col modello Pro: ≈ 300 DPI fino a ~A3/30×40, ≈150 DPI su 50×70/70×100 (ottimo per poster visti a distanza).
- Regole di qualità + Guardiano anatomico riducono molto i difetti (dita, volti), ma nessun modello generativo può garantire la perfezione al 100%: usa "Correggi mani e volti" se serve.
- Gli account email sono locali al dispositivo (per sincronizzarli servirebbe un backend, es. Firebase/Supabase).
