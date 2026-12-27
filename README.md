# La consegna dei due regali — A Laura Adventure

RPG natalizio top-down realizzato con Phaser 3, HTML, CSS e JavaScript, pensato per GitHub Pages.

## Pubblicazione su GitHub Pages
1. Crea una repository GitHub (ad esempio `laura-christmas-adventure`).
2. Carica tutti i file e le cartelle di questo progetto nella root della repository.
3. Apri **Settings → Pages**.
4. In **Build and deployment**, seleziona **Deploy from a branch**.
5. Seleziona `main` e `/ (root)`, poi salva.
6. Condividi l'indirizzo `https://TUO-USERNAME.github.io/laura-christmas-adventure/`.

## Comandi
- Desktop: frecce o WASD per muoversi; Spazio o Z per interagire.
- Smartphone: frecce direzionali e pulsante AZIONE.
- ZAINO: seleziona gli oggetti da utilizzare.
- DIARIO: consulta gli indizi raccolti.
- MAPPA: consulta le ambientazioni.

## Requisiti runtime
Phaser 3.80.1 viene caricato da jsDelivr con fallback su unpkg; è necessaria una connessione Internet al primo caricamento.

## QA
I controlli automatici sono in `tests/`:
- `python tests/assets_check.py`
- `python tests/workshop_geometry.py`
- `node --check js/game.js`
- `node tests/playtest.cjs`

Il rapporto QA è in `PLAYTEST_REPORT.md`. I test logici usano uno stub Phaser e non sostituiscono il playtest reale su browser e smartphone.


## Installazione su iPhone
Per avviare l'avventura senza la barra degli indirizzi di Safari: apri il sito in Safari, tocca Condividi → Aggiungi alla schermata Home, quindi avvia il gioco dalla nuova icona. Ruota il dispositivo in orizzontale. Safari non permette a una normale scheda web di nascondere la propria interfaccia o bloccare autonomamente la rotazione.
