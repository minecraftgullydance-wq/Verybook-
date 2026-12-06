# Prototipo Fase 2 — La Testa Altrove

Statico, senza build. Avvio: `cd prototype && python3 -m http.server 8080` → http://localhost:8080

- Pagine (router a hash): home con Testa 3D, cassetti/shop (filtri, ricerca, ordinamento), scheda reperto, Distraimi, gift finder, borsa, preferiti, selezioni.
- **Tutti i contenuti sono segnaposto** (prodotti, marchi, prezzi, testi spedizione). Nessun dato raccolto, nessun pagamento.
- 3D: Three.js r187 (MIT, `vendor/`), geometria procedurale. Fallback SVG se: no WebGL2, `prefers-reduced-motion`, device debole.
- Font self-hosted, tutti OFL: Fraunces, Instrument Sans, Courier Prime (`fonts/`).
- Accessibilità: skip link, focus visibile, alternativa HTML ai pensieri 3D, `aria-pressed`, borsa come dialog con `inert`.
