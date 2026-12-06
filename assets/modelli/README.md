# Modelli 3D

- `sorgenti/` — STL originali generati con Meshy (caricati dal cliente). Senza colore: i colori sono definiti da `tools/stl-to-glb.mjs` con la palette del brand.
- `glb/` — GLB ottimizzati (Y-up, base al centro, saldati, semplificati, compressi meshopt). Copia servita dal prototipo in `prototype/modelli/`.
- Rigenerare: `cd tools && npm i && npm run modelli` poi copiare `assets/modelli/glb/*.glb` in `prototype/modelli/`.

| Modello | Uso | Triangoli | Peso |
|---|---|---|---|
| busto (Serene Marble Muse) | La Testa, tagliata a 86% dell'altezza con clipping | 26.000 | ~166 KB |
| calotta (Ivory Dome) | Calotta sollevata | 3.000 | ~22 KB |
| candela (Pastel Serenity Candle) | pensiero «Fumi» | 7.000 | ~47 KB |
| barattolo (Honey Glow Jar) | pensiero «Pelle» | 9.000 | ~60 KB |
| lettera (Pastel Correspondence) | pensiero «Carta» | 9.000 | ~56 KB |

## Licenza — DA VERIFICARE prima della pubblicazione
I modelli sono generati con Meshy. I diritti d'uso commerciale dipendono dal **piano Meshy usato al momento della generazione** (piano gratuito: di norma licenza CC BY 4.0 con obbligo di attribuzione a Meshy; piani a pagamento: titolarità all'utente). Il cliente deve confermare il piano e conservare la prova (ricevuta/pagina termini); se piano gratuito, aggiungere l'attribuzione nel sito. Termini: https://www.meshy.ai/license (verificare la versione in vigore).
