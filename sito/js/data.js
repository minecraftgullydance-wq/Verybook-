// DATI SEGNAPOSTO — nessun prodotto, prezzo o marchio è reale. Verranno sostituiti da Shopify.
export const CASSETTI = [
  { id:'fumi',     nome:'Fumi & Profumi',   sub:'candele, incensi, fragranze', colore:'#7A2433', glifo:'candela' },
  { id:'te',       nome:'Tè & Botaniche',   sub:'tisane, spezie, foglie',      colore:'#5C5F2E', glifo:'tazza' },
  { id:'casa',     nome:'Ceramiche & Casa', sub:'oggetti da tenere in vista',  colore:'#D4A3A0', glifo:'vaso' },
  { id:'carta',    nome:'Carta & Penna',    sub:'cartoleria, stampe, cartoline', colore:'#D9A62E', glifo:'carta' },
  { id:'pelle',    nome:'Pelle & Bagno',    sub:'cosmetica indipendente',      colore:'#B53C25', glifo:'barattolo' },
  { id:'bijoux',   nome:'Bijoux & Tasche',  sub:'piccoli accessori',           colore:'#2B3FD6', glifo:'anello' },
];
export const PRODOTTI = [
  { id:'p01', c:'fumi',  nome:'Candela «Biblioteca d\'estate»', marchio:'Marchio segnaposto A', prezzo:24, tag:['regalo','casa'], novita:true,
    perche:'Segnaposto: qui andrà una riga scritta da chi ha scelto l\'oggetto. Per esempio: «Perché sa di libri lasciati al sole».',
    caratteristiche:['Cera vegetale','Stoppino in cotone','Durata ~40 ore'], misure:'Ø 8 cm · 9 cm', uso:'Accendila e lascia perdere la lista delle cose da fare.', disp:'disponibile', varianti:['Piccola','Grande'] },
  { id:'p02', c:'te',    nome:'Tè «Lunedì in ritardo»', marchio:'Marchio segnaposto B', prezzo:12, tag:['regalo','curioso'], novita:false,
    perche:'Segnaposto: la storia del perché questo tè è nel negozio.', caratteristiche:['Miscela nera e agrumi','50 g','Lattina riutilizzabile'], misure:'Lattina 7×7×10 cm', uso:'Acqua a 95° per 4 minuti. Non rispondere alle mail nel frattempo.', disp:'disponibile', varianti:[] },
  { id:'p03', c:'casa',  nome:'Tazza «Una cosa tira l\'altra»', marchio:'Creazione del negozio (segnaposto)', prezzo:18, tag:['fatto-qui','regalo'], novita:true,
    perche:'Segnaposto: le creazioni originali avranno la loro storia di produzione.', caratteristiche:['Ceramica smaltata','Lavabile in lavastoviglie'], misure:'300 ml', uso:'Per tè, caffè, e per tenere le penne che non scrivono.', disp:'ultimi pezzi', varianti:['Senape','Bordeaux','Oliva'] },
  { id:'p04', c:'carta', nome:'Cartolina «Ero venuta solo a dare un\'occhiata»', marchio:'Creazione del negozio (segnaposto)', prezzo:3.5, tag:['fatto-qui','curioso'], novita:false,
    perche:'Segnaposto: illustrazione originale stampata su carta certificata.', caratteristiche:['Stampa su carta cotone','Busta inclusa'], misure:'A6', uso:'Si scrive, si spedisce. Oppure si appende e si finge di non averla comprata.', disp:'disponibile', varianti:[] },
  { id:'p05', c:'pelle', nome:'Balsamo labbra «Segnaposto»', marchio:'Marchio segnaposto C', prezzo:9, tag:['regalo'], novita:false,
    perche:'Segnaposto: motivazione della scelta.', caratteristiche:['Cera d\'api','Senza profumo'], misure:'15 ml', uso:'Quando serve. Cioè sempre.', disp:'disponibile', varianti:['Neutro','Miele'] },
  { id:'p06', c:'bijoux',nome:'Anello «Ingranaggio»', marchio:'Marchio segnaposto D', prezzo:32, tag:['curioso','fuori-traccia'], novita:true,
    perche:'Segnaposto: perché un anello a forma di ingranaggio è esattamente ciò che non sapevi di volere.', caratteristiche:['Ottone dorato','Regolabile'], misure:'Misura unica', uso:'Si indossa. Si gira nervosamente durante le riunioni.', disp:'disponibile', varianti:[] },
  { id:'p07', c:'fumi',  nome:'Incenso «Sala d\'attesa»', marchio:'Marchio segnaposto E', prezzo:8, tag:['curioso'], novita:false,
    perche:'Segnaposto.', caratteristiche:['20 bastoncini','Legno di sandalo'], misure:'20 cm', uso:'Acceso con il vento contro.', disp:'disponibile', varianti:[] },
  { id:'p08', c:'casa',  nome:'Vaso «Testa tra le nuvole»', marchio:'Marchio segnaposto F', prezzo:46, tag:['fuori-traccia','casa'], novita:true,
    perche:'Segnaposto: un vaso a forma di testa. Naturalmente.', caratteristiche:['Gres','Fatto a mano'], misure:'12 × 16 cm', uso:'Con fiori, matite, o niente.', disp:'su ordinazione', varianti:[] },
  { id:'p09', c:'te',    nome:'Spezie «Cena improvvisata»', marchio:'Marchio segnaposto G', prezzo:11, tag:['regalo'], novita:false,
    perche:'Segnaposto.', caratteristiche:['Miscela 40 g','Senza additivi'], misure:'Barattolo 5×5×8 cm', uso:'Sul riso, sul pollo, sull\'umore.', disp:'disponibile', varianti:[] },
  { id:'p10', c:'carta', nome:'Taccuino «Idee a metà»', marchio:'Creazione del negozio (segnaposto)', prezzo:14, tag:['fatto-qui','regalo'], novita:false,
    perche:'Segnaposto.', caratteristiche:['96 pagine puntinate','Copertina in cotone'], misure:'A5', uso:'Per le idee non finite. Sono la maggior parte.', disp:'disponibile', varianti:['Bordeaux','Senape'] },
];
export const DISTRAZIONI = [
  'Ero venuta solo a dare un\'occhiata.', 'Non ti serve. Ma lo vuoi.', 'Una cosa tira l\'altra.',
  'La testa è altrove. Gli occhi qui.', 'Non tutto ha un senso. Per fortuna.', 'Segui il filo. Se lo trovi.',
];
export const GIFT_Q = [
  { q:'Che faccia fa la domenica mattina?', o:[['Pigra e profumata','fumi'],['Con la tazza in mano','te'],['Con una penna in bocca','carta']] },
  { q:'Cosa ha sempre in tasca?', o:[['Un oggetto inutile','bijoux'],['Un biglietto scritto a metà','carta'],['Qualcosa da annusare','fumi']] },
  { q:'Quanto spendi?', o:[['Fino a 15 €','15'],['15–30 €','30'],['Oltre','99']] },
];

// Diario: testi editoriali in bozza (nessun fatto aziendale inventato).
export const ARTICOLI = [
  { slug:'elogio-delle-cose-inutili', titolo:'Elogio delle cose inutili', occhiello:'Filosofia da cassetto', data:'2026-12-01',
    estratto:'Una candela non risolve niente. Ed è proprio questo il punto.',
    corpo:['Ci sono oggetti che servono a qualcosa e oggetti che servono a qualcuno. I secondi sono quelli che teniamo.',
      'Una tazza con una frase stupida, una cartolina mai spedita, un barattolo che profuma di domenica: non migliorano la produttività. Migliorano le giornate, che è un\'altra cosa.',
      'In questo negozio scegliamo così: se un oggetto ci fa fermare, sorridere o perdere il filo per un attimo, ha già fatto il suo lavoro.'], prodotti:['p01','p04','p06'] },
  { slug:'come-scegliere-un-te', titolo:'Come scegliere un tè (senza diventare esperti)', occhiello:'Guide brevi', data:'2026-11-20',
    estratto:'Tre domande, zero snobismo. Il resto lo fa l\'acqua calda.',
    corpo:['Prima domanda: quando lo bevi? La mattina vuole un nero deciso, il pomeriggio un verde o un bianco, la sera una tisana senza teina.',
      'Seconda: lo vuoi da solo o in compagnia di qualcosa? Gli agrumi stanno bene coi dolci, le spezie col freddo.',
      'Terza: quanta pazienza hai? Le foglie intere chiedono qualche minuto in più. Ripagano.'], prodotti:['p02','p09','p03'] },
  { slug:'regali-per-chi-ha-gia-tutto', titolo:'Regali per chi ha già tutto', occhiello:'Idee regalo', data:'2026-11-05',
    estratto:'Ha già tutto. Tranne questo, probabilmente.',
    corpo:['Chi ha già tutto non ha bisogno di niente. Per questo bisogna regalargli qualcosa che non sapeva di volere.',
      'Funzionano gli oggetti piccoli con una storia, quelli che si notano dopo: un anello strano, un taccuino per le idee a metà, una candela con un nome assurdo.',
      'E se proprio non sai, c\'è il pulsante blu. Distraimi. Non giudica.'], prodotti:['p06','p10','p08'] },
];

// Pagine informative: struttura pronta, dati legali DA COMPLETARE dal negozio (non inventati).
export const INFO = {
  spedizioni:{ titolo:'Spedizioni', testo:['Tempi e costi di spedizione: [DA COMPLETARE].','Soglia di spedizione gratuita usata nel prototipo: 50 € (da confermare).','Corriere e tracciamento: [DA COMPLETARE].'] },
  resi:{ titolo:'Resi e rimborsi', testo:['Diritto di recesso: 14 giorni dalla consegna per legge (Codice del Consumo, art. 52).','Modalità di reso e costi: [DA COMPLETARE].'] },
  pagamenti:{ titolo:'Pagamenti', testo:['I pagamenti saranno gestiti dal checkout sicuro del provider e-commerce (proposto: Shopify). Nessun dato di carta passa dal sito.','Metodi accettati: [DA COMPLETARE dopo l\'attivazione].'] },
  privacy:{ titolo:'Privacy', testo:['Titolare del trattamento: Alessandra Monari [DA COMPLETARE: forma dell\'attività, indirizzo, P.IVA, email].','Il testo completo va redatto o verificato da un consulente.'] },
  cookie:{ titolo:'Cookie', testo:['Il sito usa solo cookie tecnici di default. Statistiche e marketing si attivano solo col tuo consenso (banner).','Elenco cookie e fornitori: [DA COMPLETARE all\'attivazione degli strumenti].'] },
  condizioni:{ titolo:'Condizioni di vendita', testo:['Venditore: Alessandra Monari [DA COMPLETARE: forma dell\'attività, sede, P.IVA].','Testo completo delle condizioni: [DA COMPLETARE con consulente].'] },
  contatti:{ titolo:'Contatti', testo:['Email, telefono, indirizzo e orari: [DA COMPLETARE].'] },
};
