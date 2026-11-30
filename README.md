# Atlante dei borghi pugliesi — versione per GitHub Pages

Ricostruzione statica del WebGIS pubblico https://g1a8zn-vincenzo-colaprice.shinyapps.io/Atlante/, acquisito il 28 novembre 2026. Non richiede R, Shiny, chiavi API o una fase di compilazione.

## Pubblicazione su GitHub Pages

1. Estrai lo ZIP.
2. Crea o apri il repository GitHub destinato al sito.
3. Carica **il contenuto** della cartella `atlante-github` nella radice del repository: `index.html`, `app.js`, `data`, `vendor`, `.nojekyll` e gli altri file. Non caricare soltanto lo ZIP.
4. In **Settings → Pages → Build and deployment**, seleziona **Deploy from a branch**, ramo **main**, cartella **/(root)**, quindi **Save**.
5. Apri l'indirizzo pubblicato mostrato da GitHub Pages. I percorsi relativi funzionano anche per `https://nome.github.io/nome-repository/`.

Documentazione: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Consultazione locale

Apri `index.html` in un browser moderno con WebGL attivo. I dati sono inclusi anche come JavaScript per non richiedere `fetch` da un file locale. Se il browser limita i file locali, servi la cartella con un server HTTP, per esempio `python -m http.server 8000`, e visita `http://localhost:8000`.

Per la base naturale serve una connessione Internet. I livelli tematici, le geometrie, i popup e le tabelle sono locali e non dipendono dal vecchio server Shiny.

## Contenuti recuperati

- Abitanti: confini di 257 comuni; dataset e segnaposto per 2023, 2022 e 2011; 88 borghi nel 2023 e 2022, 84 nella selezione 2011; legenda e tabella ricercabile e ordinabile.
- Patrimonio bio-culturale: 46 geometrie di parchi/riserve, 48 di beni naturali, 14 di comunità linguistiche; 138 segnaposto complessivi (88 borghi, 12 beni UNESCO, 25 patrimoni immateriali, 13 istituzioni culturali); modalità Singola e Relazionale, filtri e popup originali.
- Accessibilità: 88 territori dei borghi, 20 geometrie regionali, 3 aeroporti, 175 stazioni, 4.725 geometrie ferroviarie e 6.143 stradali; quattro metriche e relativi colori estratti dall'applicazione.
- Tre CSV derivati dalle tabelle pubbliche complete. Il CSV demografico comprende le tre colonne annuali; i download sono esportazioni statiche e non riproducono il download R lato server.
- GeoJSON delle geometrie e dei segnaposto, con popup e stili recuperati. I nomi dei file e le quantità sono elencati in `manifest.json`.

## Base naturale bianca

La base usa dati OpenStreetMap distribuiti da OpenFreeMap e visualizzati con MapLibre all'interno di Leaflet. Mostra sfondo bianco, acque, corsi d'acqua e coperture del suolo (boschi, prati, zone umide, sabbia, ghiaccio), senza strade, edifici, punti d'interesse o etichette urbane. La selezione segue le classi del dataset cartografico, non un censimento esclusivo di elementi non antropici.

Gli elementi infrastrutturali della sezione Accessibilità sono livelli tematici originali e restano attivabili con le rispettive caselle. Le attribuzioni OSM/OpenFreeMap sono visibili sulle mappe. Lo stile è modificabile in `app.js`, nella costante `naturalStyle`.

Servizio cartografico: https://openfreemap.org/quick_start/

## Fedeltà e limiti

Testi, struttura, CSS, geometrie, simboli, colori, legende, popup e valori provengono dall'interfaccia pubblica e dai messaggi che il server invia al client. Non sono stati ricostruiti o inventati dati mancanti. Le geometrie hanno la precisione e l'eventuale semplificazione della versione pubblicata.

Non è il progetto R originale: codice lato server, file sorgenti non esposti e procedimenti di network analysis non sono recuperabili da questi dati. Non si garantisce l'identità di ogni comportamento interno o combinazione di filtri non osservata. La modalità Relazionale conserva le posizioni ottenute con tutte le categorie attive e le filtra localmente; non ricalcola sul server la posizione dei gruppi dopo un filtro.

Le tabelle sono fotografie dei dati pubblicati, non aggiornamenti al 2026. Le classificazioni e le eventuali incongruenze presenti nella fonte sono conservate. I dati JSON/JS sono necessari al sito; i GeoJSON sono esportazioni aggiuntive per riuso GIS.

Verifica: controlli di sintassi, risorse locali e test DOM di tutte le sezioni e dei principali controlli superati. Il test DOM usa Leaflet e DataTables reali, ma sostituisce la base MapLibre con uno stub. Il browser integrato non ha raggiunto il server HTTP locale: rendering WebGL, resa visiva e interazione grafica dei popup non sono stati collaudati visivamente. Aprire il sito e controllare questi aspetti prima della pubblicazione definitiva.

## File e attribuzioni

- `index.html`: interfaccia originale adattata all'esecuzione statica.
- `app.js`: filtri, navigazione e nuova base cartografica.
- `data/atlante-data.js`: dati caricati dal sito.
- `data/atlante.json`: stessa struttura in JSON per ispezione e riuso.
- `data/*.csv`, `data/geojson/*.geojson`: esportazioni dei dati.
- `vendor/`: dipendenze locali, con avvisi di copyright nei file; vedere `THIRD_PARTY.md`.
- `manifest.json`: provenienza, conteggi e hash SHA-256 dei file.

I contenuti e i dataset dell'Atlante restano attribuiti alle rispettive fonti (ISTAT, UNESCO, ICCD/IDEA, Ministero della Cultura, dati regionali e OpenStreetMap), come indicato nei testi e nei popup originali. Questa ricostruzione non attribuisce una nuova licenza ai materiali della fonte. Conservare le attribuzioni quando si ripubblicano i dati.
